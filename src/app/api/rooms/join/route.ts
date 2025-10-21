import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { code, peerId } = await request.json()

    // Validate input
    if (!code || !peerId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find the room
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

    if (!room.isActive) {
      return NextResponse.json(
        { error: 'Room is not active' },
        { status: 400 }
      )
    }

    // Check if peer is already in the room
    const existingParticipant = await db.participant.findUnique({
      where: { peerId }
    })

    if (existingParticipant) {
      return NextResponse.json(
        { error: 'Already joined this room' },
        { status: 409 }
      )
    }

    // Add participant to room
    const participant = await db.participant.create({
      data: {
        roomId: room.id,
        peerId,
        isHost: false
      }
    })

    // Update room with new participant count
    const updatedRoom = await db.room.findUnique({
      where: { code },
      include: {
        participants: true
      }
    })

    return NextResponse.json({
      room: updatedRoom,
      participant
    })
  } catch (error) {
    console.error('Error joining room:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}