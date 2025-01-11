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
