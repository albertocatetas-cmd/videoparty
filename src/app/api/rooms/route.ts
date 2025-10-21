import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { code, mode, hostId, videoUrl } = await request.json()

    // Validate input
    if (!code || !mode || !hostId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if room code already exists
    const existingRoom = await db.room.findUnique({
      where: { code }
    })

    if (existingRoom) {
      return NextResponse.json(
        { error: 'Room code already exists' },
        { status: 409 }
      )
    }

    // Create new room
    const room = await db.room.create({
      data: {
        code,
        mode,
        hostId,
        videoUrl,
        participants: {
          create: {
            peerId: hostId,
            isHost: true
          }
        }
      },
      include: {
        participants: true
      }
    })

    return NextResponse.json(room)
  } catch (error) {
    console.error('Error creating room:', error)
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

    return NextResponse.json(room)
  } catch (error) {
    console.error('Error fetching room:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}