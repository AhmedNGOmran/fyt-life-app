import { Alert, Image, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Exercise } from '../data/exercises';
import { EXERCISE_IMAGES } from '../data/images';
import { kcalFor, kcalFull } from '../lib/calories';
import { COLORS, type FontSet } from '../theme';

type Props = {
  exercise: Exercise;
  index: number;
  total: number;
  /** One boolean per set, in order. */
  done: boolean[];
  /** Raw weight text as typed, e.g. "20 kg". */
  load: string;
  /** Name typed for a Client Choice exercise. */
  choiceName: string;
  bodyKg: number;
  fonts: FontSet;
  onToggleSet: (setIndex: number) => void;
  onLoadChange: (text: string) => void;
  onChoiceChange: (text: string) => void;
  onStartTimer: (minutes: number, label: string) => void;
};

export function ExerciseCard({
  exercise: ex,
  index,
  total,
  done,
  load,
  choiceName,
  bodyKg,
  fonts,
  onToggleSet,
  onLoadChange,
  onChoiceChange,
  onStartTimer,
}: Props) {
  const doneCount = done.slice(0, ex.sets).filter(Boolean).length;
  const isDone = ex.sets > 0 && doneCount === ex.sets;
  const displayName = ex.id === 'client-choice' && choiceName.trim() ? choiceName.trim() : ex.name;
  const kcalDone = kcalFor(ex, doneCount, bodyKg, load);
  const kcalAll = kcalFull(ex, bodyKg, load);

  async function openDemo() {
    if (!ex.demoUrl) return;
    try {
      const ok = await Linking.canOpenURL(ex.demoUrl);
      if (ok) await Linking.openURL(ex.demoUrl);
      else Alert.alert('Could not open link', ex.demoUrl);
    } catch {
      Alert.alert('Could not open link', ex.demoUrl);
    }
  }

  return (
    <View style={styles.card}>
      {ex.img ? (
        <View style={[styles.imgWrap, ex.fit === 'contain' && styles.imgWrapContain]}>
          <Image
            source={EXERCISE_IMAGES[ex.img]}
            style={styles.img}
            resizeMode={ex.fit === 'contain' ? 'contain' : 'cover'}
            accessibilityLabel={ex.alt ?? ex.name}
          />
        </View>
      ) : (
        <View style={styles.noImg}>
          <Text style={[styles.noImgTitle, { fontFamily: fonts.display }]}>Your pick</Text>
          <Text style={[styles.noImgSub, { fontFamily: fonts.body }]}>
            Any exercise you like — name it below.
          </Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.stepLine}>
          <Text style={[styles.step, { fontFamily: fonts.bodyBold }]}>
            Step {index + 1} of {total} · {ex.section}
          </Text>
          {isDone && <Text style={[styles.doneBadge, { fontFamily: fonts.bodyBold }]}>✓ Done</Text>}
        </View>

        <Text style={[styles.name, { fontFamily: fonts.display }]}>{displayName}</Text>

        <View style={styles.stats}>
          <Stat label="Sets" value={String(ex.sets)} fonts={fonts} />
          <Stat label="Reps" value={ex.reps} fonts={fonts} />
          <Stat label="Tempo" value={ex.tempo} fonts={fonts} />
          <Stat label="Rest" value={ex.rest} fonts={fonts} />
        </View>

        {ex.notes ? <Text style={[styles.notes, { fontFamily: fonts.body }]}>{ex.notes}</Text> : null}

        {ex.demoUrl ? (
          <Pressable onPress={openDemo} accessibilityRole="link" hitSlop={8}>
            <Text style={[styles.demoLink, { fontFamily: fonts.bodySemi }]}>
              Watch the demo on MuscleWiki ↗
            </Text>
          </Pressable>
        ) : null}

        <View style={styles.kcalLine}>
          <View>
            <Text style={[styles.kLab, { fontFamily: fonts.bodyBold }]}>Calories — this exercise</Text>
            <Text style={[styles.kVal, { fontFamily: fonts.display }]}>≈ {kcalDone} kcal</Text>
          </View>
          <Text style={[styles.kSub, { fontFamily: fonts.body }]}>
            Full exercise: ≈ {kcalAll} kcal{'\n'}at {bodyKg} kg body weight
          </Text>
        </View>

        {ex.id === 'client-choice' ? (
          <View style={styles.loadRow}>
            <Text style={[styles.fieldLabel, { fontFamily: fonts.bodyBold }]}>What did you pick?</Text>
            <TextInput
              style={[styles.input, { fontFamily: fonts.body }]}
              value={choiceName}
              onChangeText={onChoiceChange}
              placeholder="e.g. Cable Fly"
              placeholderTextColor={COLORS.dim}
              returnKeyType="done"
            />
          </View>
        ) : null}

        <Text style={[styles.setsHead, { fontFamily: fonts.bodyBold }]}>
          Tick each set as you finish it
        </Text>
        <View style={styles.sets}>
          {Array.from({ length: ex.sets }, (_, i) => {
            const on = !!done[i];
            return (
              <Pressable
                key={i}
                style={[styles.setBtn, on && styles.setBtnOn]}
                onPress={() => onToggleSet(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`Set ${i + 1}${on ? ' done' : ''}`}
              >
                <Text
                  style={[styles.setBtnText, { fontFamily: fonts.displaySemi }, on && styles.setBtnTextOn]}
                >
                  {on ? '✓' : i + 1}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {ex.weightField ? (
          <View style={styles.loadRow}>
            <Text style={[styles.fieldLabel, { fontFamily: fonts.bodyBold }]}>
              Weight used (optional — updates calories)
            </Text>
            <TextInput
              style={[styles.input, { fontFamily: fonts.body }]}
              value={load}
              onChangeText={onLoadChange}
              placeholder="e.g. 20 kg"
              placeholderTextColor={COLORS.dim}
              keyboardType="decimal-pad"
              returnKeyType="done"
            />
          </View>
        ) : null}

        {ex.timerMinutes ? (
          <Pressable
            style={styles.timerBtn}
            onPress={() => onStartTimer(ex.timerMinutes as number, ex.name)}
            accessibilityRole="button"
          >
            <Text style={[styles.timerBtnText, { fontFamily: fonts.bodyBold }]}>
              Start {ex.timerMinutes} min timer
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function Stat({ label, value, fonts }: { label: string; value: string; fonts: FontSet }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statLabel, { fontFamily: fonts.bodyBold }]}>{label}</Text>
      <Text style={[styles.statValue, { fontFamily: fonts.displaySemi }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imgWrap: {
    backgroundColor: '#000000',
  },
  imgWrapContain: {
    backgroundColor: COLORS.white,
  },
  img: {
    width: '100%',
    height: 230,
  },
  noImg: {
    height: 150,
    backgroundColor: COLORS.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 16,
  },
  noImgTitle: {
    fontSize: 22,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  noImgSub: {
    fontSize: 15,
    color: COLORS.dim,
    textAlign: 'center',
  },
  body: {
    padding: 16,
  },
  stepLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  step: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.accent,
    flex: 1,
  },
  doneBadge: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 14,
  },
  name: {
    fontSize: 34,
    fontWeight: '700',
    textTransform: 'uppercase',
    lineHeight: 36,
    marginTop: 6,
    color: COLORS.text,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  stat: {
    flex: 1,
    backgroundColor: COLORS.surface2,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  statValue: {
    marginTop: 2,
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  notes: {
    marginTop: 14,
    fontSize: 16,
    color: COLORS.text,
  },
  demoLink: {
    marginTop: 12,
    fontWeight: '600',
    fontSize: 16,
    color: COLORS.accent,
  },
  kcalLine: {
    marginTop: 14,
    backgroundColor: COLORS.accentSoft,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  kLab: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  kVal: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.accent,
    lineHeight: 26,
  },
  kSub: {
    fontSize: 13,
    color: COLORS.dim,
    textAlign: 'right',
  },
  setsHead: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.dim,
    marginTop: 18,
  },
  sets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  setBtn: {
    width: 54,
    height: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBtnOn: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  setBtnText: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.text,
  },
  setBtnTextOn: {
    color: COLORS.accentInk,
  },
  loadRow: {
    marginTop: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  input: {
    marginTop: 6,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface2,
    color: COLORS.text,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  timerBtn: {
    marginTop: 16,
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  timerBtnText: {
    color: COLORS.accentInk,
    fontWeight: '700',
    fontSize: 16,
  },
});
