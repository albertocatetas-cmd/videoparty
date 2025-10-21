'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Play, ExternalLink } from 'lucide-react'

interface SampleVideo {
  id: string
  title: string
  description: string
  url: string
  duration: string
  category: string
}

const sampleVideos: SampleVideo[] = [
  {
    id: '1',
    title: 'Big Buck Bunny',
    description: 'Video de demostración clásico de código abierto',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '9:56',
    category: 'Animación'
  },
  {
    id: '2',
    title: 'Elephant Dream',
    description: 'Primera película corta de Blender de código abierto',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    duration: '10:53',
    category: 'Animación'
  },
  {
    id: '3',
    title: 'Sintel',
    description: 'Otra producción de código abierto de Blender Foundation',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    duration: '14:48',
    category: 'Animación'
  },
  {
    id: '4',
    title: 'Tears of Steel',
    description: 'Película de ciencia ficción de Blender Institute',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    duration: '12:14',
    category: 'Ciencia Ficción'
  },
  {
    id: '5',
    title: 'We Are Going on Bullrun',
    description: 'Video musical de código abierto',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    duration: '3:13',
    category: 'Música'
  },
  {
    id: '6',
    title: 'For Bigger Blazes',
    description: 'Video publicitario de demostración',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: '0:15',
    category: 'Publicidad'
  }
]

interface SampleVideosProps {
  onVideoSelect: (url: string) => void
}

export default function SampleVideos({ onVideoSelect }: SampleVideosProps) {
  const handleVideoSelect = (video: SampleVideo) => {
    onVideoSelect(video.url)
  }

  return (
    <Card className="bg-black/50 backdrop-blur-md border-purple-500/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Play className="w-5 h-5" />
          Videos de Ejemplo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {sampleVideos.map((video) => (
            <div
              key={video.id}
              className="flex items-center justify-between p-3 bg-purple-900/20 rounded-lg hover:bg-purple-900/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-white font-medium truncate">{video.title}</h4>
                  <Badge variant="outline" className="text-xs border-purple-500/30 text-purple-300">
                    {video.duration}
                  </Badge>
                </div>
                <p className="text-gray-400 text-sm mb-2">{video.description}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {video.category}
                  </Badge>
                  <Badge variant="default" className="text-xs">
                    Directo
                  </Badge>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleVideoSelect(video)}
                className="ml-3 bg-purple-600 hover:bg-purple-700"
              >
                <Play className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
          <div className="flex items-start gap-2">
            <ExternalLink className="w-4 h-4 text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm text-blue-300 font-medium mb-1">
                Videos de prueba
              </p>
              <p className="text-xs text-blue-200">
                Estos son videos de demostración gratuitos proporcionados por Google para pruebas. 
                Son ideales para probar la funcionalidad de sincronización.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}