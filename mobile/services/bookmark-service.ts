import { supabase } from "@/lib/supabase"
import { Bookmark, BookmarkInput, BookmarkTargets } from "@/types/bookmark"

export const getUserBookmarkTargets = async (userId: string): Promise<BookmarkTargets> => {
  try {
    const { data: bookmarksData, error: fetchError } = await supabase
      .from("bookmarks")
      .select("bus_id, stop_id")
      .eq("user_id", userId)

    if (fetchError) throw fetchError

    const bookmarks = bookmarksData || []

    const busIds = new Set<string>()
    const stopIds = new Set<string>()

    bookmarks.forEach((bookmark) => {
      if (bookmark.bus_id) busIds.add(bookmark.bus_id)
      if (bookmark.stop_id) stopIds.add(bookmark.stop_id)
    })

    return { busIds, stopIds }
  } catch (error) {
    console.error("Error fetching bookmark IDs:", error)

    return {
      busIds: new Set(),
      stopIds: new Set(),
    }
  }
}

export const saveBookmark = async (input: BookmarkInput): Promise<void> => {
  try {
    if (!input.bus_id && !input.stop_id) {
      throw new Error("Either bus_id or stop_id must be provided")
    }

    let query = supabase.from("bookmarks").select("id").eq("user_id", input.user_id)

    query = input.bus_id
      ? query.eq("bus_id", input.bus_id).is("stop_id", null)
      : query.eq("stop_id", input.stop_id).is("bus_id", null)

    const { data: existingData, error: fetchError } = await query.maybeSingle()

    console.log("Existing bookmark data:", existingData)

    if (fetchError) throw fetchError

    if (existingData) {
      const { error: deleteBookmarkError } = await supabase.from("bookmarks").delete().eq("id", existingData.id)

      if (deleteBookmarkError) throw deleteBookmarkError
    }

    const { error: insertError } = await supabase.from("bookmarks").insert({
      user_id: input.user_id,
      bus_id: input.bus_id ?? null,
      stop_id: input.stop_id ?? null,
    })

    if (insertError) throw insertError
  } catch (error) {
    console.error("Error toggling bookmark:", error)
    throw error
  }
}

export const myStopsBookmarks = async (userId: string): Promise<Bookmark[]> => {
  try {
    const { data: bookmarksData, error: fetchError } = await supabase
      .from("bookmarks")
      .select(
        `
        *,
        stop:stop_id(*)
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (fetchError) throw fetchError

    return bookmarksData
  } catch (error) {
    console.error("Error fetching bookmarks:", error)
    return []
  }
}

export const myBusesBookmarks = async (userId: string): Promise<Bookmark[]> => {
  try {
    const { data: bookmarksData, error: fetchError } = await supabase
      .from("bookmarks")
      .select(
        `
        *,
        bus:bus_id(
          *,
          schedules:bus_stop_times(
            scheduled_time
          )
        )
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    if (fetchError) throw fetchError

    if (!bookmarksData?.length) return []

    return bookmarksData.map((bookmark) => {
      if (bookmark.bus) {
        const busWithSchedules = {
          ...bookmark.bus,
          schedules: bookmark.bus.schedules.map((schedule: any) => schedule?.scheduled_time),
        }

        return { ...bookmark, bus: busWithSchedules }
      }

      return bookmark
    })
  } catch (error) {
    console.error("Error fetching bookmarks:", error)
    return []
  }
}
