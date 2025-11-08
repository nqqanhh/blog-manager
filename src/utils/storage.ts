import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "BLOG_POSTS_V1";

export async function loadPosts() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}
export async function savePosts(posts: any) {
  await AsyncStorage.setItem(KEY, JSON.stringify(posts));
}
