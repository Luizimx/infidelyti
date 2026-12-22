import { type NextRequest, NextResponse } from "next/server"

const RAPIDAPI_KEY = "42865ce77amsh6b3ec8ac168e4c3p1ae1b6jsndc1ea20ce2d0"
const RAPIDAPI_HOST = "ig-downloader-api.p.rapidapi.com"
const PROFILE_ENDPOINT = `https://${RAPIDAPI_HOST}/api/v2/instagram/profile`

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ success: false, error: "Username is required" }, { status: 400 })
    }

    console.log("[v0] Fetching profile from ig-downloader-api (v2) for:", username)

    const response = await fetch(PROFILE_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
      },
      body: JSON.stringify({ username }),
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)

    if (!response.ok || !data || data.success === false) {
      const message = data?.message || data?.error || response.statusText || "Failed to fetch Instagram profile"
      console.error("[v0] Instagram profile API error:", response.status, message)
      return NextResponse.json(
        {
          success: false,
          error: message,
        },
        { status: response.status === 200 ? 404 : response.status },
      )
    }

    // A API v2 devolve o perfil em result, mas mantemos os níveis extras
    // (result.data / result.user) por compatibilidade com respostas antigas.
    const profile = data.result
    const sources = [profile, profile?.data, profile?.user, profile?.data?.user].filter(Boolean)
    const readValue = (...keys: string[]) => {
      for (const source of sources) {
        for (const key of keys) {
          const value = source?.[key]
          if (value !== undefined && value !== null && value !== "") return value
        }
      }
      return undefined
    }
    const readCount = (...keys: string[]) => {
      const value = readValue(...keys)
      const count = Number(typeof value === "object" ? value?.count : value)
      return Number.isFinite(count) ? count : 0
    }

    const followersCount = readCount("followersCount", "followers_count", "follower_count", "followers", "edge_followed_by")
    const followingCount = readCount("followingCount", "following_count", "following", "followings", "edge_follow")
    const postsCount = readCount("postsCount", "posts_count", "media_count", "posts", "edge_owner_to_timeline_media")
    const profilePicUrl =
      readValue(
        "avatarUrl",
        "profile_pic_url_hd",
        "profile_pic_url",
        "profile_picture_url",
        "profile_pic",
        "avatar",
        "profile_image",
      ) || ""
    const biography = readValue("biography", "bio", "description", "about") || ""

    return NextResponse.json({
      success: true,
      profile: {
        username: readValue("username", "user_name", "handle") || username,
        full_name: readValue("fullName", "full_name", "name") || "",
        biography,
        profile_pic_url: profilePicUrl,
        followers_count: followersCount,
        following_count: followingCount,
        posts_count: postsCount,
        media_count: postsCount,
        is_verified: Boolean(readValue("isVerified", "is_verified", "verified")),
        is_private: Boolean(readValue("isPrivate", "is_private", "private")),
        website: readValue("externalUrl", "external_url", "website") || "",
        email: "",
        phone_number: "",
        follower_count: followersCount,
        raw_data: profile,
      },
    })
  } catch (error: any) {
    console.error("[v0] Error fetching Instagram profile:", error.message || error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch Instagram profile",
      },
      { status: 500 },
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
