import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useEffect, useState } from 'react';

const OPERATORS = ['÷', '×', '−', '+'];
const KEY_GAP = 10;
const BUTTONS = [
  ['AC', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '=']
];

export default function App() {
  const [current, setCurrent] = useState('0');
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [resetNext, setResetNext] = useState(false);
  const [keyWidth, setKeyWidth] = useState(0);

  const formatted = value => {
    const number = Number(value);
    return Number.isFinite(number)
      ? number.toLocaleString(undefined, { maximumFractionDigits: 10 })
      : 'Error';
  };

  const calculate = () => {
    if (previous === null || !operator) return;
    const a = Number(previous);
    const b = Number(current);
    const results = { '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? NaN : a / b };
    const answer = results[operator];
    setCurrent(Number.isFinite(answer) ? String(Number(answer.toPrecision(12))) : 'Error');
    setPrevious(null);
    setOperator(null);
    setResetNext(true);
  };

  const press = key => {
    if (key === 'AC') {
      setCurrent('0'); setPrevious(null); setOperator(null); setResetNext(false); return;
    }
    if (key === '⌫') { setCurrent(value => value.length > 1 ? value.slice(0, -1) : '0'); return; }
    if (key === '±') { setCurrent(value => value === '0' ? value : String(-Number(value))); return; }
    if (key === '%') { setCurrent(value => String(Number(value) / 100)); return; }
    if (key === '=') { calculate(); return; }
    if (OPERATORS.includes(key)) {
      if (previous !== null && !resetNext) calculate();
      setPrevious(current); setOperator(key); setResetNext(true); return;
    }
    if (resetNext) { setCurrent(key === '.' ? '0.' : key); setResetNext(false); return; }
    if (key === '.' && current.includes('.')) return;
    setCurrent(value => value === '0' && key !== '.' ? key : value + key);
  };

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleKey = event => {
      const keyMap = {
        '/': '÷', '*': '×', '-': '−', '+': '+',
        Divide: '÷', Multiply: '×', Subtract: '−', Add: '+',
        NumpadDivide: '÷', NumpadMultiply: '×', NumpadSubtract: '−', NumpadAdd: '+'
      };
      if (/^[0-9.]$/.test(event.key)) press(event.key);
      else if (keyMap[event.key] || keyMap[event.code]) press(keyMap[event.key] || keyMap[event.code]);
      else if (event.key === 'Enter' || event.code === 'NumpadEnter' || event.key === '=') press('=');
      else if (event.key === 'Escape') press('AC');
      else if (event.key === 'Backspace') press('⌫');
      else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  });

  const buttonStyle = key => {
    const width = keyWidth
      ? key === '0' ? keyWidth * 2 + KEY_GAP : keyWidth
      : key === '0' ? '47%' : '22%';
    return [
    styles.key,
    { width },
    ['AC', '±', '%'].includes(key) && styles.utilityKey,
    OPERATORS.includes(key) && styles.operatorKey,
    key === '=' && styles.equalsKey
    ];
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <View style={styles.calculator}>
        <Text style={styles.brand}>CALCULATOR</Text>
        <View style={styles.display}>
          <Text style={styles.expression}>{previous !== null && operator ? `${formatted(previous)} ${operator}` : ' '}</Text>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.result}>{formatted(current)}</Text>
        </View>
        <View
          style={styles.keys}
          onLayout={event => setKeyWidth((event.nativeEvent.layout.width - KEY_GAP * 3) / 4)}
        >
          {BUTTONS.flat().map(key => (
            <TouchableOpacity key={key} activeOpacity={0.7} style={buttonStyle(key)} onPress={() => press(key)}>
              <Text style={styles.keyText}>{key}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0b1020', justifyContent: 'center', padding: 20 },
  calculator: { backgroundColor: '#161d31', borderRadius: 28, padding: 20, elevation: 10, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 20 },
  brand: { color: '#9aa8c7', fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 16 },
  display: { height: 136, justifyContent: 'flex-end', alignItems: 'flex-end', paddingBottom: 18 },
  expression: { color: '#9aa8c7', fontSize: 17, minHeight: 24 },
  result: { color: '#f8fafc', fontSize: 64, fontWeight: '700', width: '100%', textAlign: 'right' },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: KEY_GAP },
  key: { height: 64, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#26324d' },
  utilityKey: { backgroundColor: '#303f65' },
  operatorKey: { backgroundColor: '#4652a2' },
  equalsKey: { backgroundColor: '#6d7cff' },
  keyText: { color: '#f8fafc', fontSize: 25, fontWeight: '600' }
});

