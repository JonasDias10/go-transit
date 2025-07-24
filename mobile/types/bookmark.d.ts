import { Bus } from "./bus";
import { Stop } from "./stop";

export type BusBookmark = {
  busId: string;
  name: string;
};

export type StopBookmark = {
  stopId: string;
  name: string;
};

export type Bookmark = {
  busBookmarks: BusBookmark[];
  stopBookmarks: StopBookmark[];
};

export type CompleteBookmarks = {
  buses: Bus[];
  stops: Stop[];
};
