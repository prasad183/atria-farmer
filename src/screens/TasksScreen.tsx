import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, StyleSheet } from 'react-native';

type TaskItem = {
  _id: string;
  title: string;
  status: string;
};

const INITIAL_TASKS: TaskItem[] = [
  { _id: '1', title: 'Test Task', status: 'pending' },
  { _id: '2', title: 'Completed Task', status: 'completed' },
];

export default function TasksScreen() {
  const [items, setItems] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nextId, setNextId] = useState(3);

  const load = () => {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      setItems(INITIAL_TASKS);
      setLoading(false);
    }, 200);
  };

  useEffect(() => {
    load();
  }, []);

  function handleAddTask() {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      const newTask: TaskItem = {
        _id: String(nextId),
        title: `New Task ${nextId}`,
        status: 'pending',
      };
      setItems((prev) => [newTask, ...prev]);
      setNextId((prev) => prev + 1);
      setLoading(false);
    }, 200);
  }

  return (
    <View style={styles.container}>
      <Button title={loading ? 'Loading…' : 'Add Task'} onPress={handleAddTask} disabled={loading} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.status}>{item.status}</Text>
          </View>
        )}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>No tasks yet</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  list: {
    marginTop: 16,
    gap: 12,
  },
  item: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  title: {
    fontWeight: '600',
    fontSize: 16,
  },
  status: {
    marginTop: 4,
    color: '#475569',
  },
  empty: {
    textAlign: 'center',
    marginTop: 32,
    color: '#64748b',
  },
  error: {
    marginTop: 12,
    color: '#b91c1c',
  },
});

