import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from '@expo-google-fonts/barlow';
import {
  BarlowCondensed_500Medium,
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from '@expo-google-fonts/barlow-condensed';
import { DAYS, type Exercise } from './src/data/exercises';
import { BARLOW_FONTS, COLORS, SYSTEM_FONTS, type FontSet } from './src/theme';
import { kcalFor, kcalFull } from './src/lib/calories';
import {
  emptyDayState,
  loadState,
  saveState,
  type DayState,
} from './src/lib/storage';
import { ExerciseCard } from './src/components/ExerciseCard';
import { RestTimer, type TimerState } from './src/components/RestTimer';

const DAY_SHORT: Record<string, string> = { upper: 'Upper', lower: 'Lower', home: 'Home' };

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_500Medium,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  });
  const fonts: FontSet = fontsLoaded ? BARLOW_FONTS : SYSTEM_FONTS;

  // If the bundled fonts ever fail to load, fall back to system fonts after 4 s.
  const [fontTimedOut, setFontTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFontTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const [dayId, setDayId] = useState('upper');
  const [bodyKg, setBodyKg] = useState(84);
  const [bodyKgText, setBodyKgText] = useState('84');
  const [days, setDays] = useState<Record<string, DayState>>({});
  const [hydrated, setHydrated] = useState(false);
  const [timer, setTimer] = useState<TimerState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const scrollRef = useRef<ScrollViewInstance | null>(null);

  // Load saved session once.
  useEffect(() => {
    loadState().then((saved) => {
      if (saved) {
        setBodyKg(saved.bodyKg);
        setBodyKgText(String(saved.bodyKg));
        setDays(saved.days ?? {});
      }
      setHydrated(true);
    });
  }, []);

  // Persist every change once loaded.
  useEffect(() => {
    if (!hydrated) return;
    saveState({ bodyKg, days });
  }, [bodyKg, days, hydrated]);

  // Rest/workout countdown.
  const timerRunning = timer !== null && !timer.finished;
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimer((t) => {
        if (!t || t.finished) return t;
        if (t.left <= 1) {
          Vibration.vibrate(200);
          return { ...t, left: 0, finished: true };
        }
        return { ...t, left: t.left - 1 };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];
  const dayState: DayState = days[day.id] ?? emptyDayState();

  function updateDay(next: DayState) {
    setDays((prev) => ({ ...prev, [day.id]: next }));
  }

  function doneCountFor(ex: Exercise): number {
    return (dayState.done[ex.id] ?? []).slice(0, ex.sets).filter(Boolean).length;
  }
  function isDone(ex: Exercise): boolean {
    return ex.sets > 0 && doneCountFor(ex) === ex.sets;
  }
  const doneExercises = day.exercises.filter(isDone).length;
  const kcalDone = day.exercises.reduce(
    (sum, ex) => sum + kcalFor(ex, doneCountFor(ex), bodyKg, dayState.loads[ex.id] ?? ''),
    0,
  );
  const kcalFullSession = day.exercises.reduce(
    (sum, ex) => sum + kcalFull(ex, bodyKg, dayState.loads[ex.id] ?? ''),
    0,
  );

  function startTimer(seconds: number, label: string) {
    setTimer({ label, total: seconds, left: seconds, finished: false });
  }

  function toggleSet(ex: Exercise, idx: number) {
    const arr = [...(dayState.done[ex.id] ?? [])];
    const nowDone = !arr[idx];
    arr[idx] = nowDone;
    updateDay({ ...dayState, done: { ...dayState.done, [ex.id]: arr } });
    const allDone = arr.slice(0, ex.sets).every(Boolean);
    if (nowDone && ex.restSeconds > 0 && !allDone) {
      startTimer(ex.restSeconds, `Rest — ${ex.name}`);
    } else if (!nowDone || allDone) {
      setTimer(null);
    }
  }

  function switchDay(id: string) {
    if (id === day.id) return;
    setDayId(id);
    setConfirmReset(false);
    setTimer(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  function onBodyKgText(text: string) {
    setBodyKgText(text);
    const v = parseFloat(text);
    if (isFinite(v) && v >= 30 && v <= 250) setBodyKg(v);
  }

  function resetDay() {
    updateDay(emptyDayState());
    setConfirmReset(false);
    setTimer(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  if (!fontsLoaded && !fontError && !fontTimedOut) {
    return null; // bundled fonts loading
  }

  // Session summary grouped by section, in plan order.
  const sectionOrder: string[] = [];
  const sectionKcal: Record<string, { done: number; full: number }> = {};
  for (const ex of day.exercises) {
    if (!(ex.section in sectionKcal)) {
      sectionKcal[ex.section] = { done: 0, full: 0 };
      sectionOrder.push(ex.section);
    }
    sectionKcal[ex.section].done += kcalFor(
      ex,
      doneCountFor(ex),
      bodyKg,
      dayState.loads[ex.id] ?? '',
    );
    sectionKcal[ex.section].full += kcalFull(ex, bodyKg, dayState.loads[ex.id] ?? '');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[styles.content, timer ? styles.contentWithTimer : null]}
      >
        <View style={styles.headRow}>
          <View style={styles.headLeft}>
            <Text style={[styles.kicker, { fontFamily: fonts.bodyBold }]}>FYT Strength · Phase 1</Text>
            <Text style={[styles.dayTitle, { fontFamily: fonts.display }]}>{day.title}</Text>
          </View>
          <View style={styles.headRight}>
            <Text style={[styles.countBig, { fontFamily: fonts.display }]}>
              {doneExercises}
              <Text style={styles.countDim}>/{day.exercises.length}</Text>
            </Text>
            <Text style={[styles.sub, { fontFamily: fonts.body }]}>exercises done</Text>
            <Text style={[styles.kcalHead, { fontFamily: fonts.bodyBold }]}>
              ≈ {kcalDone} kcal so far
            </Text>
          </View>
        </View>

        <View style={styles.daySwitch}>
          {DAYS.map((d) => {
            const active = d.id === day.id;
            return (
              <Pressable
                key={d.id}
                style={[styles.dayBtn, active && styles.dayBtnActive]}
                onPress={() => switchDay(d.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.dayLab, { fontFamily: fonts.bodyBold }]}>{d.dayLabel}</Text>
                <Text
                  style={[
                    styles.dayName,
                    { fontFamily: fonts.display },
                    active && styles.dayNameActive,
                  ]}
                >
                  {DAY_SHORT[d.id] ?? d.title}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.progress}>
          <View
            style={[
              styles.progressFill,
              { width: `${day.exercises.length ? (doneExercises / day.exercises.length) * 100 : 0}%` },
            ]}
          />
        </View>

        <View style={styles.weightRow}>
          <Text style={[styles.weightLabel, { fontFamily: fonts.bodyBold }]}>Your weight</Text>
          <TextInput
            style={[styles.weightInput, { fontFamily: fonts.bodySemi }]}
            value={bodyKgText}
            onChangeText={onBodyKgText}
            onBlur={() => setBodyKgText(String(bodyKg))}
            keyboardType="decimal-pad"
            returnKeyType="done"
            accessibilityLabel="Your body weight in kilograms"
          />
          <Text style={[styles.unit, { fontFamily: fonts.body }]}>kg</Text>
          <Text style={[styles.hint, { fontFamily: fonts.body }]}>
            Calories are worked out from this — change it to yours.
          </Text>
        </View>

        {doneExercises === day.exercises.length && day.exercises.length > 0 ? (
          <View style={styles.completeBanner}>
            <View style={styles.completeTick}>
              <Text style={styles.completeTickText}>✓</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.completeTitle, { fontFamily: fonts.display }]}>
                Workout complete
              </Text>
              <Text style={[styles.completeSub, { fontFamily: fonts.body }]}>
                All {day.exercises.length} steps ticked off — ≈ {kcalDone} kcal burnt. Nice work.
              </Text>
            </View>
          </View>
        ) : null}

        {day.exercises.map((ex, i) => (
          <ExerciseCard
            key={`${day.id}-${ex.id}`}
            exercise={ex}
            index={i}
            total={day.exercises.length}
            done={dayState.done[ex.id] ?? []}
            load={dayState.loads[ex.id] ?? ''}
            choiceName={dayState.choice}
            bodyKg={bodyKg}
            fonts={fonts}
            onToggleSet={(setIdx) => toggleSet(ex, setIdx)}
            onLoadChange={(text) =>
              updateDay({ ...dayState, loads: { ...dayState.loads, [ex.id]: text } })
            }
            onChoiceChange={(text) => updateDay({ ...dayState, choice: text })}
            onStartTimer={startTimer}
          />
        ))}

        <View style={styles.block}>
          <Text style={[styles.blockTitle, { fontFamily: fonts.display }]}>Session total</Text>
          <View style={styles.summary}>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLab, { fontFamily: fonts.bodyBold }]}>Total burnt so far</Text>
              <Text style={[styles.totalVal, { fontFamily: fonts.display }]}>≈ {kcalDone} kcal</Text>
            </View>
            <View style={[styles.totalRow, styles.totalRowPlain]}>
              <Text style={[styles.totalLabDim, { fontFamily: fonts.bodyBold }]}>
                Full session if completed
              </Text>
              <Text style={[styles.totalValPlain, { fontFamily: fonts.display }]}>
                ≈ {kcalFullSession} kcal
              </Text>
            </View>
            {sectionOrder.map((sec) => (
              <View key={sec} style={styles.secRow}>
                <Text style={[styles.secName, { fontFamily: fonts.body }]}>{sec}</Text>
                <Text style={[styles.secKcal, { fontFamily: fonts.displaySemi }]}>
                  ≈ {sectionKcal[sec].done}{' '}
                  <Text style={styles.secKcalDim}>/ {sectionKcal[sec].full} kcal</Text>
                </Text>
              </View>
            ))}
            <Text style={[styles.fine, { fontFamily: fonts.body }]}>
              Estimates use the standard MET formula at {bodyKg} kg body weight: kcal = MET × 3.5 ×
              kg ÷ 200 × active minutes, with active time taken from each exercise’s sets, reps and
              tempo. Entering a weight for an exercise scales its figure by the extra load moved.
              Client Choice has no estimate — it depends on what you pick.
            </Text>
          </View>

          <View style={styles.resetZone}>
            {!confirmReset ? (
              <Pressable style={styles.ghostBtn} onPress={() => setConfirmReset(true)}>
                <Text style={[styles.ghostBtnText, { fontFamily: fonts.bodyBold }]}>
                  Reset this day’s ticks
                </Text>
              </Pressable>
            ) : (
              <View style={styles.confirmRow}>
                <Text style={[styles.confirmText, { fontFamily: fonts.bodySemi }]}>
                  Clear all ticks and weights for {day.title}?
                </Text>
                <Pressable style={styles.accentBtn} onPress={resetDay}>
                  <Text style={[styles.accentBtnText, { fontFamily: fonts.bodyBold }]}>Yes, reset</Text>
                </Pressable>
                <Pressable style={styles.ghostBtn} onPress={() => setConfirmReset(false)}>
                  <Text style={[styles.ghostBtnText, { fontFamily: fonts.bodyBold }]}>Keep</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {timer ? (
        <View style={styles.timerDock}>
          <RestTimer
            timer={timer}
            fonts={fonts}
            onSkip={() => setTimer(null)}
            onDismiss={() => setTimer(null)}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },
  contentWithTimer: {
    paddingBottom: 190,
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 8,
  },
  headLeft: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: COLORS.accent,
  },
  dayTitle: {
    fontSize: 32,
    fontWeight: '700',
    textTransform: 'uppercase',
    lineHeight: 34,
    marginTop: 2,
    color: COLORS.text,
  },
  headRight: {
    alignItems: 'flex-end',
  },
  countBig: {
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 32,
    color: COLORS.text,
  },
  countDim: {
    color: COLORS.dim,
  },
  sub: {
    fontSize: 13,
    color: COLORS.dim,
  },
  kcalHead: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 15,
    marginTop: 2,
  },
  daySwitch: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.surface2,
    borderRadius: 14,
    padding: 5,
    marginTop: 12,
  },
  dayBtn: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: 'transparent',
    paddingVertical: 8,
    alignItems: 'center',
  },
  dayBtnActive: {
    backgroundColor: COLORS.accent,
  },
  dayLab: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: COLORS.text,
    opacity: 0.75,
  },
  dayName: {
    fontSize: 20,
    fontWeight: '700',
    textTransform: 'uppercase',
    lineHeight: 22,
    color: COLORS.text,
  },
  dayNameActive: {
    color: COLORS.accentInk,
  },
  progress: {
    height: 8,
    backgroundColor: COLORS.surface2,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 999,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  weightLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  weightInput: {
    width: 84,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderRadius: 9,
    paddingVertical: 7,
    paddingHorizontal: 10,
    fontSize: 16,
    fontWeight: '600',
  },
  unit: {
    color: COLORS.dim,
    fontSize: 15,
  },
  hint: {
    fontSize: 13,
    color: COLORS.dim,
    flexBasis: '100%',
  },
  completeBanner: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    borderRadius: 16,
    padding: 14,
  },
  completeTick: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTickText: {
    color: COLORS.accentInk,
    fontSize: 20,
    fontWeight: '800',
  },
  completeTitle: {
    fontSize: 22,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: COLORS.text,
  },
  completeSub: {
    fontSize: 14,
    color: COLORS.dim,
    marginTop: 2,
  },
  block: {
    marginTop: 26,
  },
  blockTitle: {
    fontSize: 26,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: COLORS.text,
    marginBottom: 10,
  },
  summary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
  },
  totalRowPlain: {
    borderBottomWidth: 0,
    paddingTop: 8,
  },
  totalLab: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  totalLabDim: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 14,
    color: COLORS.dim,
  },
  totalVal: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.accent,
    lineHeight: 36,
  },
  totalValPlain: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 36,
  },
  secRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    borderStyle: 'dashed',
  },
  secName: {
    fontSize: 15,
    color: COLORS.text,
  },
  secKcal: {
    fontWeight: '700',
    fontSize: 17,
    color: COLORS.text,
  },
  secKcalDim: {
    color: COLORS.dim,
    fontSize: 13,
    fontWeight: '400',
  },
  fine: {
    fontSize: 13,
    color: COLORS.dim,
    marginTop: 10,
    lineHeight: 18,
  },
  resetZone: {
    marginTop: 16,
    alignItems: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  confirmText: {
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.text,
  },
  ghostBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  ghostBtnText: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 15,
  },
  accentBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  accentBtnText: {
    color: COLORS.accentInk,
    fontWeight: '700',
    fontSize: 15,
  },
  timerDock: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
});
