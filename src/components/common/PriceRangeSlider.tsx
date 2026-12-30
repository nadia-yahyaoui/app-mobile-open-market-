import { useRef, useState } from "react";
import { PanResponder, StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";

interface Props {
  min: number;
  max: number;
  valueMin: number;
  valueMax: number;
  onChange: (min: number, max: number) => void;
}

export function PriceRangeSlider({
  min,
  max,
  valueMin,
  valueMax,
  onChange,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackWidthRef = useRef(0);

  const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v));

  const toX = (value: number) => {
    if (max === min || trackWidthRef.current === 0) return 0;
    return ((value - min) / (max - min)) * trackWidthRef.current;
  };

  const fromX = (x: number) => {
    if (max === min || trackWidthRef.current === 0) return min;
    const ratio = clamp(x / trackWidthRef.current, 0, 1);
    return Math.round(min + ratio * (max - min));
  };

  const minX = toX(valueMin);
  const maxX = toX(valueMax);

  const minResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const x = clamp(minX + gesture.dx, 0, maxX - 12);
        const v = fromX(x);
        onChange(v, valueMax);
      },
    }),
  ).current;

  const maxResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const x = clamp(maxX + gesture.dx, minX + 12, trackWidthRef.current);
        const v = fromX(x);
        onChange(valueMin, v);
      },
    }),
  ).current;

  return (
    <View>
      <Text style={styles.valueText}>
        {valueMin} TND — {valueMax} TND
      </Text>

      <View
        style={styles.track}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          trackWidthRef.current = w;
          setTrackWidth(w);
        }}
      >
        {/* barre grise */}
        <View style={styles.trackBg} />

        {/* barre rouge entre les deux curseurs */}
        <View
          style={[
            styles.trackActive,
            { left: minX, width: Math.max(0, maxX - minX) },
          ]}
        />

        {/* curseur min */}
        <View
          {...minResponder.panHandlers}
          style={[styles.thumb, { left: minX - 12 }]}
        />

        {/* curseur max */}
        <View
          {...maxResponder.panHandlers}
          style={[styles.thumb, { left: maxX - 12 }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  valueText: {
    fontSize: 16,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
    marginBottom: 14,
  },
  track: {
    height: 36,
    justifyContent: "center",
  },
  trackBg: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
  },
  trackActive: {
    position: "absolute",
    height: 4,
    borderRadius: 2,
    backgroundColor: "#DC2626",
  },
  thumb: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
