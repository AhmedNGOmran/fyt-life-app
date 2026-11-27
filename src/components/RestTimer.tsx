import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, type FontSet } from '../theme';

export type TimerState = {
  label: string;
  total: number;
  left: number;
  finished: boolean;
};

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

type Props = {
  timer: TimerState | null;
  fonts: FontSet;
  onSkip: () => void;
  onDismiss: () => void;
};

/** Sticky rest/workout countdown shown at the bottom of the screen. */
export function RestTimer({ timer, fonts, onSkip, onDismiss }: Props) {
  if (!timer) return null;
  const pct = timer.total > 0 ? (timer.left / timer.total) * 100 : 0;
  return (
    <View style={styles.box}>
      <Text style={[styles.label, { fontFamily: fonts.bodyBold }]}>{timer.label}</Text>
      <Text style={[styles.clock, { fontFamily: fonts.display }]}>
        {timer.finished ? 'Done!' : fmtClock(timer.left)}
      </Text>
      {!timer.finished && (
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${pct}%` }]} />
        </View>
      )}
      <Pressable
        style={styles.btn}
        onPress={timer.finished ? onDismiss : onSkip}
        accessibilityRole="button"
      >
        <Text style={[styles.btnText, { fontFamily: fonts.bodyBold }]}>
          {timer.finished ? 'Dismiss' : 'Skip'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: COLORS.surface2,
    borderColor: COLORS.accent,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: COLORS.dim,
  },
  clock: {
    fontSize: 44,
    fontWeight: '700',
    lineHeight: 48,
    color: COLORS.text,
  },
  bar: {
    height: 6,
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 6,
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
  },
  btn: {
    marginTop: 10,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  btnText: {
    color: COLORS.text,
    fontSize: 15,
  },
});
