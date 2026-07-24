import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, spacing, type } from '@/src/theme';

type Props = {
  label: string;
  value: string;
  placeholder?: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
};

/** Simple shopping-app style dropdown (modal list). */
export function SelectField({
  label,
  value,
  placeholder = 'Select',
  options,
  onChange,
  disabled,
}: Props) {
  const [open, setOpen] = useState(false);
  const data = useMemo(() => options, [options]);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[styles.trigger, disabled && styles.disabled]}
      >
        <Text style={[styles.value, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>{label}</Text>
            <FlatList
              data={data}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const selected = item === value;
                return (
                  <Pressable
                    style={[styles.option, selected && styles.optionOn]}
                    onPress={() => {
                      onChange(item);
                      setOpen(false);
                    }}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextOn]}>
                      {item}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontFamily: type.medium, color: colors.ink },
  trigger: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  disabled: { opacity: 0.5 },
  value: { fontFamily: type.body, color: colors.ink, flex: 1 },
  placeholder: { color: colors.muted },
  chevron: { fontFamily: type.bold, color: colors.forest, marginLeft: 8 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,32,23,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '70%',
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.md,
    paddingBottom: 28,
  },
  sheetTitle: {
    fontFamily: type.display,
    fontSize: 22,
    color: colors.ink,
    marginBottom: 12,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  optionOn: { backgroundColor: '#EAF6DF' },
  optionText: { fontFamily: type.body, color: colors.ink, fontSize: 16 },
  optionTextOn: { fontFamily: type.bold, color: colors.forest },
});
