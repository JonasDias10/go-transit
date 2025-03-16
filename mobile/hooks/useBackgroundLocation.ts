// import * as Location from "expo-location";
// import * as TaskManager from "expo-task-manager";
// import { useEffect } from "react";

// const LOCATION_TASK_NAME = "background-location-task";

// TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
//   if (error) {
//     console.error("Erro na localização em background:", error);
//     return;
//   }

//   if (data) {
//     const { locations } = data;
//     console.log("Localização atual:", locations);
//     // Você pode enviar os dados para um servidor aqui
//   }
// });

// export default function useBackgroundLocation() {
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") {
//         console.log("Permissão de localização negada");
//         return;
//       }

//       const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
//       if (backgroundStatus !== "granted") {
//         console.log("Permissão de localização em background negada");
//         return;
//       }

//       const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
//       if (!isRegistered) {
//         await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
//           accuracy: Location.Accuracy.High,
//           timeInterval: 5000, // Atualiza a cada 5 segundos
//           distanceInterval: 10, // Atualiza a cada 10 metros
//           pausesUpdatesAutomatically: false,
//           showsBackgroundLocationIndicator: true,
//         });
//       }
//     })();
//   }, []);
// }
