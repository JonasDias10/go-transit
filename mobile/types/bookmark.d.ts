export type BusBookmark = {
  busId: string;
};

export type StopBookmark = {
  stopId: string;
};

export type Bookmark = {
  busBookmarks: BusBookmark[];
  stopBookmarks: StopBookmark[];
};
