'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useRoomSync } from '@/hooks/useRoomSync'
import WelcomeModal from '@/components/welcome-modal'
import SampleVideos from '@/components/sample-videos'
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  SkipBack, 
  SkipForward,
  Users,
  Link,
  FileVideo,
  Settings,
  Wifi,
  WifiOff,
  Copy,
  Check,
  Loader2,
  HelpCircle
} from 'lucide-react'

interface VideoSource {
  type: 'local' | 'url'
  url?: string
  file?: File
}

export default function VideoPlayer() {
  const [videoSource, setVideoSource] = useState<VideoSource>({ type: 'url' })
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [roomCode, setRoomCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  
  const [copiedCode, setCopiedCode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(true)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const { roomState, isConnected, createRoom, joinRoom, leaveRoom, syncVideoState } = useRoomSync()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const updateTime = () => setCurrentTime(video.currentTime)
    const updateDuration = () => setDuration(video.duration)
    const handleEnded = () => setIsPlaying(false)

    video.addEventListener('timeupdate', updateTime)
    video.addEventListener('loadedmetadata', updateDuration)
    video.addEventListener('ended', handleEnded)

    return () => {
      video.removeEventListener('timeupdate', updateTime)
      video.removeEventListener('loadedmetadata', updateDuration)
      video.removeEventListener('ended', handleEnded)
    }
  }, [videoSource])

  // Sync video state when room state changes (for participants)
  useEffect(() => {
    if (roomState && !roomState.isHost && videoRef.current) {
      const video = videoRef.current
      
      // Update video URL if different
      if (roomState.videoUrl && video.src !== roomState.videoUrl) {
        video.src = roomState.videoUrl
      }
      
      // Sync play/pause state
      if (roomState.isPlaying !== isPlaying) {
        if (roomState.isPlaying) {
          video.play()
        } else {
          video.pause()
        }
        setIsPlaying(roomState.isPlaying)
      }
      
      // Sync current time (with tolerance to avoid jumping)
      if (Math.abs(video.currentTime - (roomState.currentTime || 0)) > 1) {
        video.currentTime = roomState.currentTime || 0
        setCurrentTime(roomState.currentTime || 0)
      }
    }
  }, [roomState, isPlaying])

  // Sync video state to server (for hosts)
  useEffect(() => {
    if (roomState?.isHost) {
      syncVideoState({
        currentTime,
        isPlaying,
        videoUrl: videoSource.url
      })
    }
  }, [currentTime, isPlaying, videoSource.url, roomState, syncVideoState])

  const handlePlayPause = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      video.pause()
    } else {
      video.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (time: number) => {
    const video = videoRef.current
    if (!video) return

    video.currentTime = time
    setCurrentTime(time)
  }

  const handleVolumeChange = (newVolume: number) => {
    const video = videoRef.current
    if (!video) return

    video.volume = newVolume
    setVolume(newVolume)
    setIsMuted(newVolume === 0)
  }

  const handleMuteToggle = () => {
    const video = videoRef.current
    if (!video) return

    if (isMuted) {
      video.volume = volume
      setIsMuted(false)
    } else {
      video.volume = 0
      setIsMuted(true)
    }
  }

  const handleFullscreen = () => {
    if (!containerRef.current) return

    if (!isFullscreen) {
      containerRef.current.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
    setIsFullscreen(!isFullscreen)
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file)
      setVideoSource({ type: 'local', url, file })
    }
  }

  const handleUrlChange = (url: string) => {
    setVideoSource({ type: 'url', url })
  }

  const handleSampleVideoSelect = (url: string) => {
    setVideoSource({ type: 'url', url })
  }

  const handleCreateRoom = async () => {
    if (!videoSource.url) {
      alert('Por favor selecciona una fuente de video primero')
      return
    }

    setIsLoading(true)
    try {
      const code = await createRoom(videoSource.url)
      setRoomCode(code)
    } catch (error) {
      alert('Error al crear la sala')
    } finally {
      setIsLoading(false)
    }
  }

  const handleJoinRoom = async () => {
    if (!joinCode.trim()) return

    setIsLoading(true)
    try {
      await joinRoom(joinCode.toUpperCase())
    } catch (error) {
      alert('Error al unirse a la sala')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLeaveRoom = () => {
    leaveRoom()
    setRoomCode('')
    setJoinCode('')
  }

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getVideoSrc = () => {
    switch (videoSource.type) {
      case 'local':
        return videoSource.url
      case 'url':
        return videoSource.url
      default:
        return ''
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowWelcome(true)}
            className="absolute top-0 right-0 text-purple-300 hover:text-purple-400"
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            Video Sync Party
          </h1>
          <p className="text-gray-300 text-lg">
            Reproduce videos en sincronía con tus amigos
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player Section */}
          <div className="lg:col-span-2">
            <Card className="bg-black/50 backdrop-blur-md border-purple-500/20">
              <CardContent className="p-0">
                {/* Video Container */}
                <div 
                  ref={containerRef}
                  className="relative aspect-video bg-black rounded-lg overflow-hidden"
                >
                  <video
                    ref={videoRef}
                    src={getVideoSrc()}
                    className="w-full h-full"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                  />

                  {/* Video Controls Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                    {/* Progress Bar */}
                    <div className="mb-4">
                      <Progress 
                        value={(currentTime / duration) * 100 || 0} 
                        className="h-1 bg-white/20 cursor-pointer"
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect()
                          const x = e.clientX - rect.left
                          const percentage = x / rect.width
                          handleSeek(percentage * duration)
                        }}
                      />
                      <div className="flex justify-between text-white text-xs mt-1">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>

                    {/* Control Buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handlePlayPause}
                          className="text-white hover:text-purple-400"
                          disabled={roomState && !roomState.isHost}
                        >
                          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSeek(Math.max(0, currentTime - 10))}
                          className="text-white hover:text-purple-400"
                          disabled={roomState && !roomState.isHost}
                        >
                          <SkipBack className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSeek(Math.min(duration, currentTime + 10))}
                          className="text-white hover:text-purple-400"
                          disabled={roomState && !roomState.isHost}
                        >
                          <SkipForward className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleMuteToggle}
                          className="text-white hover:text-purple-400"
                        >
                          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </Button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-20 accent-purple-500"
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleFullscreen}
                        className="text-white hover:text-purple-400"
                      >
                        <Maximize className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  {/* Connection Status */}
                  {roomState && (
                    <div className="absolute top-4 right-4">
                      <Badge 
                        variant={isConnected ? 'default' : 'secondary'}
                        className="flex items-center gap-2"
                      >
                        {isConnected ? (
                          <Wifi className="w-3 h-3" />
                        ) : (
                          <WifiOff className="w-3 h-3" />
                        )}
                        {isConnected ? 'Conectado' : 'Conectando...'}
                      </Badge>
                    </div>
                  )}

                  {/* Host Indicator */}
                  {roomState?.isHost && (
                    <div className="absolute top-4 left-4">
                      <Badge variant="outline" className="bg-purple-600/20 border-purple-400/50 text-purple-300">
                        Host
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Video Source Selection */}
            <Card className="mt-6 bg-black/50 backdrop-blur-md border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileVideo className="w-5 h-5" />
                  Fuente de Video
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="url" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-purple-900/20">
                    <TabsTrigger value="url" className="data-[state=active]:bg-purple-600">
                      <Link className="w-4 h-4 mr-2" />
                      URL
                    </TabsTrigger>
                    <TabsTrigger value="local" className="data-[state=active]:bg-purple-600">
                      <FileVideo className="w-4 h-4 mr-2" />
                      Local
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="space-y-4">
                    <div>
                      <Label htmlFor="video-url" className="text-white">URL del Video</Label>
                      <Input
                        id="video-url"
                        type="url"
                        placeholder="https://example.com/video.mp4"
                        value={videoSource.url || ''}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        className="bg-purple-900/20 border-purple-500/30 text-white placeholder-purple-300"
                        disabled={!!roomState}
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="local" className="space-y-4">
                    <div>
                      <Label htmlFor="video-file" className="text-white">Archivo de Video</Label>
                      <Input
                        id="video-file"
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="bg-purple-900/20 border-purple-500/30 text-white file:text-purple-300"
                        disabled={!!roomState}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Room Management Section */}
          <div className="space-y-6">
            {!roomState ? (
              <>
                {/* Create Room */}
                <Card className="bg-black/50 backdrop-blur-md border-purple-500/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Crear Sala
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center p-4 bg-purple-900/20 rounded-lg">
                      <Badge className="bg-purple-600 text-white mb-2">Modo Único</Badge>
                      <h3 className="text-white font-medium mb-2">Modo Sincronización</h3>
                      <p className="text-sm text-gray-300">
                        Todos los participantes reproducen el video desde sus propias fuentes 
                        mientras los controles se sincronizan en tiempo real.
                      </p>
                      <div className="flex justify-center mt-3">
                        <Badge variant="outline" className="text-green-400 border-green-400/30">
                          Eficiente y rápido
                        </Badge>
                      </div>
                    </div>

                    <Button
                      onClick={handleCreateRoom}
                      className="w-full bg-purple-600 hover:bg-purple-700"
                      disabled={isLoading || !videoSource.url}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        'Crear Sala'
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Join Room */}
                <Card className="bg-black/50 backdrop-blur-md border-purple-500/20">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Unirse a Sala
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="join-code" className="text-white">Código de Sala</Label>
                      <Input
                        id="join-code"
                        placeholder="ABC123"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        className="bg-purple-900/20 border-purple-500/30 text-white placeholder-purple-300 font-mono uppercase"
                        maxLength={6}
                      />
                    </div>
                    <Button
                      onClick={handleJoinRoom}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={!joinCode.trim() || isLoading}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Unirse a Sala'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </>
            ) : (
              /* Room Status */
              <Card className="bg-black/50 backdrop-blur-md border-purple-500/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Estado de la Sala
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Código:</span>
                    <span className="text-white font-mono">{roomState.code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Modo:</span>
                    <Badge variant="default">
                      Sincronización
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Rol:</span>
                    <Badge variant={roomState.isHost ? 'default' : 'outline'}>
                      {roomState.isHost ? 'Host' : 'Participante'}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Participantes:</span>
                    <span className="text-white">{roomState.participants}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Estado:</span>
                    <Badge 
                      variant={isConnected ? 'default' : 'destructive'}
                    >
                      {isConnected ? 'Conectado' : 'Desconectado'}
                    </Badge>
                  </div>

                  {roomState.isHost && (
                    <div className="pt-3 border-t border-purple-500/20">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={copyRoomCode}
                          variant="outline"
                          className="flex-1 border-purple-500/30 text-purple-300 hover:bg-purple-900/20"
                        >
                          {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copiedCode ? 'Copiado!' : 'Copiar Código'}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-purple-500/20">
                    <Button
                      onClick={handleLeaveRoom}
                      variant="destructive"
                      className="w-full"
                    >
                      Abandonar Sala
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sample Videos Section */}
          {!roomState && (
            <SampleVideos onVideoSelect={handleSampleVideoSelect} />
          )}
        </div>
      </div>
      
      {/* Welcome Modal */}
      <WelcomeModal 
        isOpen={showWelcome} 
        onClose={() => setShowWelcome(false)} 
      />
    </div>
  )
}