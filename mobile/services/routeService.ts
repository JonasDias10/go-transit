import { db } from "@/config/firebase";
import {
  collection,
  doc,
  runTransaction,
  arrayRemove,
  arrayUnion,
  writeBatch,
  getDoc,
  getDocs,
  WriteBatch,
} from "firebase/firestore";
import { ROUTES_COLLECTION_NAME, BUSES_COLLECTION_NAME, STOPS_COLLECTION_NAME } from "./collections";
import { Route } from "@/types/route";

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

  if (!docSnap.exists()) {
    throw new Error("Route does not exist");
  }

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

  const routeSnapshot = await getDoc(routeDocRef);

  if (!routeSnapshot.exists()) {
    throw new Error("Route does not exist");
  }

  const routeData = routeSnapshot.data() as Route;

  const stops = routeData.stops || [];
  const buses = routeData.buses || [];

  const batch = writeBatch(db);

  stops.forEach(({ id }) => {
    const stopDocRef = doc(db, STOPS_COLLECTION_NAME, id);
    batch.update(stopDocRef, {
      routes: arrayRemove({ id: routeId }),
    });
  });

  buses.forEach(({ id }) => {
    const busDocRef = doc(db, BUSES_COLLECTION_NAME, id);
    batch.update(busDocRef, {
      routes: arrayRemove({ id: routeId }),
    });
  });

  batch.delete(routeDocRef);

  await batch.commit();
};

export const getAllRoutes = async (): Promise<Route[]> => {
  const collectionRef = collection(db, ROUTES_COLLECTION_NAME);
  const querySnapshot = await getDocs(collectionRef);
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Route) || [];
};
