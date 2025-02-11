import { db } from "@/config/firebase";
import { Bus } from "@/types/bus";
import { Route } from "@/types/route";
import { Stop } from "@/types/stop";
import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  writeBatch,
  WriteBatch,
} from "firebase/firestore";
import { BUSES_COLLECTION_NAME, ROUTES_COLLECTION_NAME, STOPS_COLLECTION_NAME } from "./collections";

type AddRouteType = Pick<Route, "name" | "buses" | "stops">;

type IdType = {
  id: string;
};

export const addRoute = async (route: AddRouteType): Promise<void> => {
  const routeCollectionRef = collection(db, ROUTES_COLLECTION_NAME);

  await runTransaction(db, async (transaction) => {
    const routeDocRef = doc(routeCollectionRef);

    const routeId = routeDocRef.id;

    transaction.set(routeDocRef, {
      ...route,
      id: routeId,
      reviews: [],
    });

    route.buses.forEach(({ id }) => {
      const busDocRef = doc(db, BUSES_COLLECTION_NAME, id);
      transaction.update(busDocRef, {
        routes: arrayUnion({ id: routeId }),
      });
    });

    route.stops.forEach(({ id }) => {
      const stopDocRef = doc(db, STOPS_COLLECTION_NAME, id);
      transaction.update(stopDocRef, {
        routes: arrayUnion({ id: routeId }),
      });
    });
  });
};

const updateRelations = (
  currentItems: IdType[],
  newItems: IdType[],
  collectionName: string,
  routeId: string,
  batch: WriteBatch,
): void => {
  const currentIds = new Set(currentItems.map(({ id }) => id));
  const newIds = new Set(newItems.map(({ id }) => id));

  const itemsToAdd = newItems.filter(({ id }) => !currentIds.has(id));
  const itemsToRemove = currentItems.filter(({ id }) => !newIds.has(id));

  itemsToAdd.forEach(({ id }) => {
    const itemDocRef = doc(db, collectionName, id);
    batch.update(itemDocRef, {
      routes: arrayUnion({ id: routeId }),
    });
  });

  itemsToRemove.forEach(({ id }) => {
    const itemDocRef = doc(db, collectionName, id);
    batch.update(itemDocRef, {
      routes: arrayRemove({ id: routeId }),
    });
  });
};

export const updateRoute = async (routeId: string, route: Partial<AddRouteType>): Promise<void> => {
  const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, routeId);

  const docSnap = await getDoc(routeDocRef);

  if (!docSnap.exists()) throw new Error("Route does not exist");

  const currentRoute = docSnap.data() as Route;

  const currentStops = currentRoute.stops || [];
  const currentBuses = currentRoute.buses || [];
  const newStops = route.stops || [];
  const newBuses = route.buses || [];

  const batch = writeBatch(db);

  updateRelations(currentStops, newStops, STOPS_COLLECTION_NAME, routeId, batch);
  updateRelations(currentBuses, newBuses, BUSES_COLLECTION_NAME, routeId, batch);

  batch.update(routeDocRef, route);

  await batch.commit();
};

export const deleteRoute = async (routeId: string): Promise<void> => {
  const routeDocRef = doc(db, ROUTES_COLLECTION_NAME, routeId);

  await runTransaction(db, async (transaction) => {
    const routeSnapshot = await transaction.get(routeDocRef);

    if (!routeSnapshot.exists()) throw new Error("Route does not exist");

    const routeData = routeSnapshot.data() as Route;
    const stops = routeData.stops || [];
    const buses = routeData.buses || [];

    const stopDocRefs = stops.map(({ id }) => doc(db, STOPS_COLLECTION_NAME, id));
    const busDocRefs = buses.map(({ id }) => doc(db, BUSES_COLLECTION_NAME, id));

    const stopSnapshots = await Promise.all(stopDocRefs.map((ref) => transaction.get(ref)));
    const busSnapshots = await Promise.all(busDocRefs.map((ref) => transaction.get(ref)));

    stopSnapshots.forEach((stopSnapshot, index) => {
      if (stopSnapshot.exists()) {
        const stopData = stopSnapshot.data() as Stop;
        const updatedRoutes = stopData.routes.filter((r) => r.id !== routeId);

        transaction.update(stopDocRefs[index], { routes: updatedRoutes });
      }
    });

    busSnapshots.forEach((busSnapshot, index) => {
      if (busSnapshot.exists()) {
        const busData = busSnapshot.data() as Bus;
        const updatedRoutes = busData.routes.filter((r) => r.id !== routeId);

        transaction.update(busDocRefs[index], { routes: updatedRoutes });
      }
    });

    transaction.delete(routeDocRef);
  });
};

export const getAllRoutes = async (): Promise<Route[]> => {
  const collectionRef = collection(db, ROUTES_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);

  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Route) || [];
};
