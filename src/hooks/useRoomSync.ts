'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

interface RoomState {
  code: string
  isHost: boolean
  participants: number
  isConnected: boolean
  videoUrl?: string
  currentTime?: number
  isPlaying?: boolean
}

interface SyncData {
  currentTime: number
  isPlaying: boolean
  videoUrl?: string
}

export function useRoomSync() {
  const [roomState, setRoomState] = useState<RoomState | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const peerIdRef = useRef<string>('')

  // Generate unique peer ID
  useEffect(() => {
    peerIdRef.current = Math.random().toString(36).substring(2, 15)
  }, [])

  // Create a new room
  const createRoom = useCallback(async (videoUrl?: string) => {
    try {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase()
      
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          mode: 'sync',
          hostId: peerIdRef.current,
          videoUrl
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create room')
      }

      const room = await response.json()
      
      setRoomState({
        code: room.code,
        isHost: true,
        participants: room.participants.length,
        isConnected: true,
        videoUrl: room.videoUrl,
        currentTime: room.currentTime,
        isPlaying: room.isPlaying
      })

      setIsConnected(true)
      return room.code
    } catch (error) {
      console.error('Error creating room:', error)
      setIsConnected(false)
      throw error
    }
  }, [])

  // Join an existing room
  const joinRoom = useCallback(async (code: string) => {
    try {
      // First, get room info
      const roomResponse = await fetch(`/api/rooms?code=${code}`)
      if (!roomResponse.ok) {
        throw new Error('Room not found')
      }

      const room = await roomResponse.json()

      // Join the room
      const joinResponse = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          peerId: peerIdRef.current
        }),
      })

      if (!joinResponse.ok) {
        throw new Error('Failed to join room')
      }

      const joinData = await joinResponse.json()

      setRoomState({
        code: room.code,
        isHost: false,
        participants: joinData.room.participants.length,
        isConnected: true,
        videoUrl: room.videoUrl,
        currentTime: room.currentTime,
        isPlaying: room.isPlaying
      })

      setIsConnected(true)
    } catch (error) {
      console.error('Error joining room:', error)
      setIsConnected(false)
      throw error
    }
  }, [])

  // Sync video state (host only)
  const syncVideoState = useCallback(async (syncData: SyncData) => {
    if (!roomState?.isHost || !roomState.code) return

    try {
      const response = await fetch('/api/rooms/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: roomState.code,
          ...syncData
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to sync room')
      }
    } catch (error) {
      console.error('Error syncing room:', error)
    }
  }, [roomState])

  // Get current sync state (participants only)
  const getSyncState = useCallback(async () => {
    if (!roomState?.code || roomState.isHost) return null

    try {
      const response = await fetch(`/api/rooms/sync?code=${roomState.code}`)
      if (!response.ok) {
        throw new Error('Failed to get sync state')
      }

      const syncData = await response.json()
      return syncData
    } catch (error) {
      console.error('Error getting sync state:', error)
      return null
    }
  }, [roomState])

  // Leave room
  const leaveRoom = useCallback(() => {
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current)
      syncIntervalRef.current = null
    }
    
    setRoomState(null)
    setIsConnected(false)
  }, [])

  // Auto-sync for participants
  useEffect(() => {
    if (roomState && !roomState.isHost) {
      syncIntervalRef.current = setInterval(async () => {
        const syncData = await getSyncState()
        if (syncData) {
          setRoomState(prev => prev ? {
            ...prev,
            currentTime: syncData.currentTime,
            isPlaying: syncData.isPlaying,
            videoUrl: syncData.videoUrl,
            participants: syncData.participants
          } : null)
        }
      }, 1000) // Sync every second

      return () => {
        if (syncIntervalRef.current) {
          clearInterval(syncIntervalRef.current)
        }
      }
    }
  }, [roomState, getSyncState])

  return {
    roomState,
    isConnected,
    createRoom,
    joinRoom,
    leaveRoom,
    syncVideoState,
    getSyncState
  }
}