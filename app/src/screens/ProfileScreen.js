import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";

export function ProfileScreen() {
  const { user, logout } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.email?.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.label}>Logged in as:</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb" },
  content: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#2563eb", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "bold" },
  label: { fontSize: 14, color: "#666", marginBottom: 5 },
  email: { fontSize: 20, fontWeight: "600", marginBottom: 40 },
  logoutBtn: { backgroundColor: "#ef4444", paddingVertical: 12, paddingHorizontal: 40, borderRadius: 8 },
  logoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});