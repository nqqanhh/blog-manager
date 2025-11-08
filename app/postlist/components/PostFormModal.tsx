// PostFormModal.tsx
import React, { useState, useEffect } from "react";
import { Modal, View, Text, TextInput, TouchableOpacity } from "react-native";

export type Post = { id: string; title: string; content: string; status: 'draft'|'published'; createdAt: number; updatedAt: number; };

export default function PostFormModal({
  visible, onClose, onSave, editing
}:{ visible:boolean; onClose:()=>void; onSave:(p:Partial<Post>)=>Promise<void>; editing?:Post; }) {
  const [title,setTitle]=useState(""); const [content,setContent]=useState("");
  const [error,setError]=useState("");

  useEffect(()=>{ 
    setTitle(editing?.title ?? ""); setContent(editing?.content ?? ""); setError("");
  },[editing,visible]);

  const handle = async ()=>{
    try{
      if(!title.trim()) throw new Error("Tiêu đề không được trống");
      await onSave({ id: editing?.id, title, content });
      onClose();
    }catch(e:any){ setError(e?.message || "Có lỗi, hãy thử lại"); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{flex:1, backgroundColor:"rgba(0,0,0,0.25)", justifyContent:"center", padding:16}}>
        <View style={{backgroundColor:"white", borderRadius:12, padding:16}}>
          <Text style={{fontWeight:"800", fontSize:16, marginBottom:8}}>
            {editing ? "Sửa bài viết" : "Tạo bài viết"}
          </Text>
          <TextInput placeholder="Tiêu đề" value={title} onChangeText={setTitle}
            style={{borderWidth:1,borderColor:"#e5e7eb",borderRadius:8,padding:10, marginBottom:8}}/>
          <TextInput placeholder="Nội dung" value={content} onChangeText={setContent} multiline numberOfLines={6}
            style={{borderWidth:1,borderColor:"#e5e7eb",borderRadius:8,padding:10, minHeight:120}}/>
          {error ? (
            <View style={{ backgroundColor:"#fee2e2", padding:8, borderRadius:8, marginTop:8 }}>
              <Text style={{ color:"#991b1b" }}>{error}</Text>
              <TouchableOpacity onPress={handle}><Text style={{ fontWeight:"700" }}>Retry</Text></TouchableOpacity>
            </View>
          ):null}
          <View style={{flexDirection:"row", justifyContent:"flex-end", gap:16, marginTop:12}}>
            <TouchableOpacity onPress={onClose}><Text>Huỷ</Text></TouchableOpacity>
            <TouchableOpacity onPress={handle}><Text style={{fontWeight:"800"}}>Lưu</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
