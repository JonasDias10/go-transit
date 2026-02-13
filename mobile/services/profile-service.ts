import { supabase } from "@/lib/supabase"
import { Nullable } from "@/types/app"
import { CursorPaginationResponse } from "@/types/auth"
import { Profile, ProfileAdminInput, ProfileInput } from "@/types/profiles"
import { RoleType } from "@/types/roles"

export const myProfile = async (userId: string): Promise<Nullable<Profile>> => {
  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select(
      `
        id,
        name,
        avatar_url,
        created_at,
        updated_at,
        tour_guide,
        blocked,
        driver_license,
        user_roles (
          role:roles (name)
        )
      `,
    )
    .eq("id", userId)
    .maybeSingle()

  if (profileError || !profileData) return null

  const { user_roles, ...other } = profileData

  const roles: RoleType[] = user_roles?.map((user_role: any) => user_role?.role?.name).filter(Boolean) as RoleType[]

  return { ...other, roles }
}

export const updateMyProfile = async (input: ProfileInput): Promise<void> => {
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      name: input.name,
      avatar: input.avatar,
      tour_guide: input.tour_guide,
      blocked: input.blocked,
      driver_license: input.driver_license,
    })
    .eq("id", input.id)

  if (profileError) throw profileError
}

type GetProfilesParams = {
  search?: string
  roles?: RoleType[]
  nextCursor?: Nullable<string>
  limit?: number
}

export const getProfiles = async ({
  search,
  roles,
  nextCursor,
  limit = 20,
}: GetProfilesParams): Promise<CursorPaginationResponse<Profile, string>> => {
  try {
    let query = supabase
      .from("profiles")
      .select(
        `
        id,
        name,
        avatar_url,
        created_at,
        updated_at,
        tour_guide,
        blocked,
        driver_license,
        user_roles!inner (
          role:roles!inner (name)
        )
      `,
      )
      .order("id", { ascending: false })
      .limit(limit)

    if (search) {
      query = query.ilike("name", `%${search}%`)
    }

    if (roles && roles.length > 0) {
      query.in("user_roles.roles.name", roles)
    }

    if (nextCursor) {
      query = query.lt("id", nextCursor)
    }

    const { data: profilesData, error: profilesError } = await query

    if (profilesError) throw profilesError

    if (!profilesData || profilesData.length === 0) {
      return {
        data: [],
        nextCursor: null,
      }
    }

    const profiles: Profile[] = profilesData.map((profileData) => {
      const { user_roles, ...other } = profileData

      const roles: RoleType[] = user_roles?.map((user_role: any) => user_role?.role?.name).filter(Boolean) as RoleType[]

      return { ...other, roles }
    })

    const newNextCursor = profiles.length === limit ? profiles[limit - 1].id : null

    return {
      data: profiles,
      nextCursor: newNextCursor,
    }
  } catch (error) {
    console.error("Error fetching profiles:", error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const updateProfileAdmin = async (input: ProfileAdminInput): Promise<void> => {
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      name: input.name,
      avatar: input.avatar,
      tour_guide: input.tour_guide,
      blocked: input.blocked,
      driver_license: input.driver_license,
    })
    .eq("id", input.id)

  if (profileError) throw profileError

  if (input.roles) {
    const { error: roleError } = await supabase.rpc("set_user_roles", {
      p_user_id: input.id,
      p_roles: input.roles,
    })

    if (roleError) throw roleError
  }
}
