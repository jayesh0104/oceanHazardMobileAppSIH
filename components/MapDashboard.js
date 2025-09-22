import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import MapViewCluster from 'react-native-map-clustering';
import * as Location from 'expo-location';
import { db } from '../services/firebase';
import { collection, onSnapshot } from "firebase/firestore";

const { width, height } = Dimensions.get('window');

function getDeltaForDistance(distanceKm, latitude = 0) {
  const latDelta = distanceKm / 111;
  const longDelta = distanceKm / (111 * Math.cos(latitude * Math.PI / 180));
  return { latitudeDelta: latDelta, longitudeDelta: longDelta };
}

export default function MapDashboard() {
  const [reports, setReports] = useState([]);
  const [userLoc, setUserLoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setUserLoc({ latitude: 28.6139, longitude: 77.2090 }); // fallback: Delhi
      } else {
        let loc = await Location.getCurrentPositionAsync({});
        setUserLoc({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude
        });
      }
    })();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reports"), (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading || !userLoc) return <ActivityIndicator />;

  // delta for 20km zoom
  const delta = getDeltaForDistance(20, userLoc.latitude);

  // For heatmap effect: Count how many reports per location (approximate)
  const hotspotPoints = {};
  reports.forEach(r => {
    if (r.location && r.location.lat && r.location.lng) {
      const key = `${r.location.lat.toFixed(3)},${r.location.lng.toFixed(3)}`;
      hotspotPoints[key] = (hotspotPoints[key] || 0) + 1;
    }
  });

  return (
    <MapViewCluster
      style={{ flex: 1, width, height }}
      initialRegion={{
        latitude: userLoc.latitude,
        longitude: userLoc.longitude,
        latitudeDelta: delta.latitudeDelta,
        longitudeDelta: delta.longitudeDelta,
      }}
      showsUserLocation={true}
      radius={40}
      clusteringEnabled={true}
      spiralEnabled={true}
    >
      {/* Marker clusters */}
      {reports.map(r =>
        r.location && r.location.lat && r.location.lng && (
          <Marker
            key={r.id}
            coordinate={{
              latitude: r.location.lat,
              longitude: r.location.lng
            }}
            title={r.eventType}
            description={r.desc}
          />
        )
      )}

      {/* Custom heatmap-like circles for hotspots */}
      {Object.entries(hotspotPoints).map(([key, count], idx) => {
        const [lat, lng] = key.split(",").map(Number);
        let radius = 300 + Math.min(count * 150, 1500); // meters
        let opacity = 0.15 + Math.min(count * 0.09, 0.5);
        let color = count > 5 ? "rgba(255,0,0," : count > 2 ? "rgba(255,165,0," : "rgba(0,0,255,";
        return (
          <Circle
            key={"hotspot" + key + idx}
            center={{ latitude: lat, longitude: lng }}
            radius={radius}
            fillColor={color + opacity + ")"}
            strokeColor={color + Math.min(opacity * 2, 0.7) + ")"}
            zIndex={-1}
          />
        );
      })}
    </MapViewCluster>
  );
}