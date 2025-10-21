import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { code, currentTime, isPlaying, videoUrl } = await request.json()

    // Validate input
    if (!code) {
      return NextResponse.json(
        { error: 'Room code is required' },
        { status: 400 }
      )
    }

    // Find and update the room
    const room = await db.room.update({
      where: { code },
      data: {
        ...(currentTime !== undefined && { currentTime }),
        ...(isPlaying !== undefined && { isPlaying }),
        ...(videoUrl && { videoUrl }),
        updatedAt: new Date()
      },
      include: {
        participants: true
      }
    })

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(room)
  } catch (error) {
    console.error('Error syncing room:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json(
        { error: 'Room code is required' },
        { status: 400 }
      )
    }

    const room = await db.room.findUnique({
      where: { code },
      include: {
        participants: true
      }
    })

    if (!room) {
      return NextResponse.json(
        { error: 'Room not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      currentTime: room.currentTime,
      isPlaying: room.isPlaying,
      videoUrl: room.videoUrl,
      participants: room.participants.length
    })
  } catch (error) {
    console.error('Error getting room sync status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}