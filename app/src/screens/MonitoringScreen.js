import { useCallback, useState } from "react";
import {
  ScrollView, View, Text, StyleSheet, RefreshControl, 
  ActivityIndicator, TouchableOpacity 
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useMqttSensor } from "../hooks/useMqttSensor.js";
import { Api } from "../services/api.js";
import { DataTable } from "../components/DataTable.js";
import { SafeAreaView } from "react-native-safe-area-context";

export function MonitoringScreen() {
  const { temperature, timestamp, connectionState, error: mqttError } = useMqttSensor();
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(null);
  
  // State Pagination
  const [page, setPage] = useState(1);
  const LIMIT = 10;

  const fetchReadings = useCallback(async (pageNum = 1) => {
    setLoading(true);
    setApiError(null);
    try {
      const data = await Api.getSensorReadings(pageNum, LIMIT);
      setReadings(data ?? []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchReadings(page);
    }, [fetchReadings, page])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1); 
    try {
      await fetchReadings(1);
    } finally {
      setRefreshing(false);
    }
  }, [fetchReadings]);

  const handleNext = () => {
    if (readings.length === LIMIT) setPage(p => p + 1);
  };

  const handlePrev = () => {
    if (page > 1) setPage(p => p - 1);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.card}>
           <Text style={styles.title}>Realtime Temperature</Text>
           <Text style={styles.temperatureText}>
            {typeof temperature === "number" ? `${temperature.toFixed(2)}°C` : "--"}
          </Text>
           <Text style={styles.metaText}>MQTT: {connectionState}</Text>
           {timestamp && <Text style={styles.metaText}>Update: {new Date(timestamp).toLocaleTimeString()}</Text>}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>History (Page {page})</Text>
          {loading && <ActivityIndicator size="small" color="#2563eb" />}
        </View>
        
        <DataTable
          columns={[
             { key: "recorded_at", title: "Time", render: (v) => v ? new Date(v).toLocaleTimeString() : "-" },
             { key: "temperature", title: "Temp", render: (v) => `${Number(v).toFixed(2)}°C` },
             { key: "threshold_value", title: "Limit", render: (v) => `${Number(v).toFixed(2)}°C` },
          ]}
          data={readings}
          keyExtractor={(item) => item.id}
        />

        <View style={styles.paginationContainer}>
          <TouchableOpacity 
            style={[styles.pageBtn, page === 1 && styles.disabledBtn]} 
            onPress={handlePrev}
            disabled={page === 1}
          >
            <Text style={styles.pageBtnText}>Sebelumnya</Text>
          </TouchableOpacity>
          
          <Text style={styles.pageNumber}>{page}</Text>

          <TouchableOpacity 
            style={[styles.pageBtn, readings.length < LIMIT && styles.disabledBtn]} 
            onPress={handleNext}
            disabled={readings.length < LIMIT}
          >
            <Text style={styles.pageBtnText}>Berikutnya</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb", padding: 16 },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 12, marginBottom: 16, elevation: 2 },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 10 },
  temperatureText: { fontSize: 42, fontWeight: "bold", color: "#ff7a59" },
  metaText: { color: "#666", marginTop: 5, fontSize: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "600" },
  paginationContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 20, paddingHorizontal: 10 },
  pageBtn: { backgroundColor: "#2563eb", padding: 10, borderRadius: 8, width: 100, alignItems: 'center' },
  disabledBtn: { backgroundColor: "#ccc" },
  pageBtnText: { color: "#fff", fontWeight: "600" },
  pageNumber: { fontSize: 16, fontWeight: "bold" }
});