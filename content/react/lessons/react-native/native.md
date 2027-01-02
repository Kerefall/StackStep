**React Native** позволяет писать приложения для iOS и Android на React. Это не страница внутри приложения: `Text` и `View` превращаются в настоящие элементы системы.

```jsx
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");

  return (
    <View style={styles.screen}>
      <TextInput value={text} onChangeText={setText} accessibilityLabel="Новое дело" />
      <Pressable
        accessibilityRole="button"
        onPress={() => setTasks([...tasks, { id: String(Date.now()), text }])}
      >
        <Text>Добавить</Text>
      </Pressable>
      <FlatList data={tasks} renderItem={({ item }) => <Text>{item.text}</Text>} />
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, padding: 16, gap: 12 } });
```

Компоненты, props, состояние, эффекты, контекст — всё знакомо. Отличия:

- любой текст лежит в `Text`, иначе будет ошибка;
- вместо `onClick` — `onPress`;
- стили — объекты, расположение строится на flexbox, по умолчанию столбцом;
- длинные списки выводит `FlatList`: он создаёт только видимые строки.

Начинать документация советует с **Expo** — набора инструментов и готовых модулей: `npx create-expo-app@latest`. Приложение можно открыть на своём телефоне через Expo Go или собранную версию для разработки.
