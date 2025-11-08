import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PostFormModal, { Post } from "../postlist/components/PostFormModal";

const KEY = "BLOG_POSTS_V1";

async function loadPosts(): Promise<Post[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}
async function savePosts(posts: Post[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(posts));
}

export default function PostListScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(10);
  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Post | undefined>();
  const [lastAt, setLastAt] = useState<number>(0);

  useEffect(() => {
    (async () => {
      const data = await loadPosts();
      setPosts(data);
      setLastAt(Date.now());
    })();
  }, []);

  const filtered = useMemo(
    () => posts.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())),
    [posts, q]
  );
  const paged = filtered.slice(0, limit);

  const onRefresh = async () => {
    setRefreshing(true);
    const data = await loadPosts();
    setPosts(data);
    setLastAt(Date.now());
    setRefreshing(false);
  };

  const upsert = async (partial: Partial<Post>) => {
    const now = Date.now();
    let next: Post[];
    if (partial.id) {
      // update
      next = posts.map((p) =>
        p.id === partial.id ? { ...p, ...partial, updatedAt: now } : p
      );
    } else {
      // create
      const item: Post = {
        id: String(now),
        title: partial.title!,
        content: partial.content || "",
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };
      next = [item, ...posts];
    }
    setPosts(next);
    await savePosts(next);
  };

  const remove = async (id: string) => {
    const next = posts.filter((p) => p.id !== id);
    setPosts(next);
    await savePosts(next);
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 18, fontWeight: "800", color: "#fff" }}>
        Bài 2 – Blog Manager
      </Text>

      <TextInput
        placeholder="Tìm theo tiêu đề..."
        placeholderTextColor={"#6b7280"}
        value={q}
        onChangeText={setQ}
        style={{
          borderWidth: 1,
          borderColor: "#e5e7eb",
          borderRadius: 8,
          padding: 10,
          marginTop: 10,
        }}
      />

      <FlatList
        style={{ marginTop: 8 }}
        data={paged}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 12,
              borderBottomWidth: 1,
              borderColor: "#f1f5f9",
            }}
          >
            <Text style={{ fontWeight: "800", color: "#fff" }}>
              {item.title}
            </Text>
            <Text numberOfLines={2} style={{ color: "#fff" }}>
              {item.content}
            </Text>
            <View style={{ flexDirection: "row", gap: 16, marginTop: 6 }}>
              <TouchableOpacity
                onPress={() => {
                  setEditing(item);
                  setModalOpen(true);
                }}
              >
                <Text style={{ color: "#2563eb" }}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert("Xoá", "Bạn chắc chắn?", [
                    { text: "Huỷ" },
                    {
                      text: "Xoá",
                      style: "destructive",
                      onPress: () => remove(item.id),
                    },
                  ])
                }
              >
                <Text style={{ color: "#b91c1c" }}>Xoá</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        onEndReached={() => setLimit((l) => Math.min(l + 10, filtered.length))}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListFooterComponent={
          filtered.length > limit ? (
            <Text style={{ textAlign: "center", padding: 12 }}>
              Đang tải...
            </Text>
          ) : null
        }
      />

      <TouchableOpacity
        onPress={() => {
          setEditing(undefined);
          setModalOpen(true);
        }}
        style={{
          position: "absolute",
          right: 16,
          bottom: 24,
          backgroundColor: "#111827",
          padding: 16,
          borderRadius: 28,
        }}
      >
        <Text style={{ color: "white", fontWeight: "800" }}>+ Bài mới</Text>
      </TouchableOpacity>

      <Text style={{ textAlign: "center", marginTop: 8, color: "#6b7280" }}>
        Cập nhật lúc:{" "}
        {lastAt ? new Date(lastAt).toLocaleTimeString() : "--:--:--"}
      </Text>

      <PostFormModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        editing={editing}
        onSave={upsert}
      />
    </SafeAreaView>
  );
}
