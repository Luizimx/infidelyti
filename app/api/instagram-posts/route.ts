import { type NextRequest, NextResponse } from "next/server"

const RAPIDAPI_KEY = "42865ce77amsh6b3ec8ac168e4c3p1ae1b6jsndc1ea20ce2d0"
const RAPIDAPI_HOST = "ig-downloader-api.p.rapidapi.com"
const POSTS_ENDPOINT = `https://${RAPIDAPI_HOST}/api/v2/instagram/posts`

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ success: false, error: "Username is required" }, { status: 400 })
    }

    console.log("[v0] Fetching Instagram posts (v2) for:", username)

    const response = await fetch(POSTS_ENDPOINT, {
      method: "POST",
      headers: {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username }),
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)

    if (!response.ok || !data || data.success === false) {
      const message = data?.message || data?.error || response.statusText || "Failed to fetch Instagram posts"
      console.error("[v0] Instagram Posts API error:", response.status, message)
      return NextResponse.json(
        {
          success: false,
          error: message,
          posts: [],
        },
        { status: response.status === 200 ? 404 : response.status },
      )
    }

    if (data.response_type === "private page") {
      console.log("[v0] Private profile detected, no posts available")
      return NextResponse.json({
        success: false,
        error: "This page is private",
        posts: [],
      })
    }

    // A API v2 devolve os posts em result.items. Mantemos os formatos antigos
    // (edges) como fallback para não quebrar caso o provedor mude a resposta.
    let items: any[] = []

    if (Array.isArray(data.result?.items)) {
      items = data.result.items
    } else if (data.result?.edges && Array.isArray(data.result.edges)) {
      items = data.result.edges.map((edge: any) => edge.node || edge)
    } else if (data.result?.data?.edges && Array.isArray(data.result.data.edges)) {
      items = data.result.data.edges.map((edge: any) => edge.node || edge)
    } else if (data.data?.edges && Array.isArray(data.data.edges)) {
      items = data.data.edges.map((edge: any) => edge.node || edge)
    } else if (data.edges && Array.isArray(data.edges)) {
      items = data.edges.map((edge: any) => edge.node || edge)
    } else if (Array.isArray(data.items)) {
      items = data.items
    }

    const posts = items.map((post: any) => {
      const media = Array.isArray(post.media) ? post.media : []
      const cover = media[0]
      return {
        id: String(post.id || post.pk || post.shortcode || ""),
        shortcode: post.shortcode || "",
        permalink: post.permalink || "",
        caption: typeof post.caption === "string" ? post.caption : post.caption?.text || post.accessibility_caption || "",
        timestamp: post.takenAt || post.taken_at || null,
        media_type: post.type === "video" ? 2 : post.media_type || 1,
        media_url:
          cover?.thumbnailUrl ||
          cover?.url ||
          post.media_url ||
          post.image_versions2?.candidates?.[0]?.url ||
          post.image_versions?.items?.[0]?.url ||
          post.thumbnail_url ||
          post.display_url ||
          post.thumbnail_resources?.[0]?.src ||
          "",
        like_count: Number(post.likeCount ?? post.like_count ?? post.edge_liked_by?.count ?? 0),
        comment_count: Number(post.commentCount ?? post.comment_count ?? post.edge_media_to_comment?.count ?? 0),
      }
    })

    return NextResponse.json({
      success: true,
      posts,
      total_count: posts.length,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching Instagram posts:", error.message || error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch Instagram posts",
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
