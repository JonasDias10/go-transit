export type BusBookmark = {
  busId: string;
  busName: string;
};

export type StopBookmark = {
  stopId: string;
  stopName: string;
};

export type Bookmark = {
  busBookmarks: BusBookmark[];
  stopBookmarks: StopBookmark[];
};
