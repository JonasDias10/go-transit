import { createClient } from "npm:@supabase/supabase-js@2"

const EXPO_PUSH_API_URL = "https://exp.host/--/api/v2/push/send"

type RequestBody = {
  bus_id: string
  bus_name: string | null
  stop_id: string
}

Deno.serve(async (req) => {
  try {
    const { bus_id, bus_name, stop_id } = (await req.json()) as RequestBody

    if (!stop_id) {
      return new Response(JSON.stringify({ error: "Missing stop_id" }), { status: 400 })
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)

    const { data: bookmarks, error: bookmarksError } = await supabase
      .from("bookmarks")
      .select("user_id")
      .eq("stop_id", stop_id)

    if (bookmarksError) throw bookmarksError

    const userIds = (bookmarks ?? []).map((bookmark) => bookmark.user_id)

    if (userIds.length === 0) {
      return new Response(JSON.stringify({ sent: 0 }), { status: 200 })
    }

    const { data: tokens, error: tokensError } = await supabase
      .from("push_tokens")
      .select("token")
      .in("user_id", userIds)

    if (tokensError) throw tokensError

    if (!tokens?.length) {
      return new Response(JSON.stringify({ sent: 0 }), { status: 200 })
    }

    const { data: stop } = await supabase.from("stops").select("name").eq("id", stop_id).maybeSingle()

    const messages = tokens.map(({ token }) => ({
      to: token,
      sound: "default",
      title: "Ônibus chegando!",
      body: `${bus_name ?? "O ônibus"} está a 100 m de ${stop?.name ?? "sua parada"}.`,
      data: { bus_id, stop_id },
    }))

    const pushResponse = await fetch(EXPO_PUSH_API_URL, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messages),
    })

    const pushResult = await pushResponse.json()

    return new Response(JSON.stringify({ sent: messages.length, pushResult }), { status: 200 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error"

    return new Response(JSON.stringify({ error: message }), { status: 500 })
  }
})
