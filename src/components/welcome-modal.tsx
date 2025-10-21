'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { 
  Users, 
  Play, 
  Settings, 
  Wifi, 
  FileVideo, 
  Link, 
  Globe,
  ArrowRight,
  Check
} from 'lucide-react'

interface WelcomeModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function WelcomeModal({ isOpen, onClose }: WelcomeModalProps) {
  const [currentStep, setCurrentStep] = useState(0)

  const steps = [
    {
      title: "Bienvenido a Video Sync Party",
      description: "La aplicación para ver videos en sincronía con tus amigos",
      icon: <Users className="w-12 h-12 text-purple-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Video Sync Party te permite crear salas para ver videos juntos en tiempo real, 
            sin necesidad de cuentas de usuario.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center gap-3 p-3 bg-purple-900/20 rounded-lg">
              <Users className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-white">Múltiples participantes</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-900/20 rounded-lg">
              <Wifi className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-white">Sincronización en tiempo real</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-900/20 rounded-lg">
              <Settings className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-white">Sincronización eficiente</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Fuentes de Video",
      description: "Soporta múltiples fuentes de video",
      icon: <FileVideo className="w-12 h-12 text-purple-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Puedes reproducir videos desde diferentes fuentes:
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-purple-900/20 rounded-lg">
              <Link className="w-5 h-5 text-blue-400" />
              <div>
                <div className="text-sm font-medium text-white">URL Directa</div>
                <div className="text-xs text-gray-400">Enlaces directos a archivos de video</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-900/20 rounded-lg">
              <FileVideo className="w-5 h-5 text-green-400" />
              <div>
                <div className="text-sm font-medium text-white">Archivo Local</div>
                <div className="text-xs text-gray-400">Sube archivos desde tu dispositivo</div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Modo de Sincronización",
      description: "La forma más eficiente de ver videos juntos",
      icon: <Settings className="w-12 h-12 text-purple-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Nuestro sistema de sincronización:
          </p>
          <Card className="bg-purple-900/20 border-purple-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Badge className="bg-purple-600 text-white">Modo Único</Badge>
                <div className="flex-1">
                  <h4 className="text-white font-medium mb-2">Modo Sincronización</h4>
                  <p className="text-sm text-gray-300 mb-2">
                    Todos los participantes cargan el video desde sus propias fuentes. 
                    Solo se sincronizan los controles (play/pause/seek) en tiempo real.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-green-400 border-green-400/30">
                      Eficiente
                    </Badge>
                    <Badge variant="outline" className="text-blue-400 border-blue-400/30">
                      Menor ancho de banda
                    </Badge>
                    <Badge variant="outline" className="text-purple-400 border-purple-400/30">
                      Sincronización perfecta
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    },
    {
      title: "Cómo Empezar",
      description: "Sencillo y rápido",
      icon: <Play className="w-12 h-12 text-purple-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-300">
            Sigue estos simples pasos:
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                1
              </div>
              <div>
                <div className="text-white font-medium">Selecciona una fuente de video</div>
                <div className="text-sm text-gray-400">URL directa o archivo local</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                2
              </div>
              <div>
                <div className="text-white font-medium">Crea una sala</div>
                <div className="text-sm text-gray-400">Comparte el código con tus amigos</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <div className="text-white font-medium">¡Disfruta juntos!</div>
                <div className="text-sm text-gray-400">El video se sincronizará automáticamente</div>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onClose()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-black/90 backdrop-blur-md border-purple-500/20 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-4">
            {steps[currentStep].icon}
            <div>
              <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                {steps[currentStep].title}
              </DialogTitle>
              <DialogDescription className="text-gray-300">
                {steps[currentStep].description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mb-6">
          {steps[currentStep].content}
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-6">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`flex-1 h-1 rounded-full ${
                index <= currentStep ? 'bg-purple-600' : 'bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                className="border-purple-500/30 text-purple-300 hover:bg-purple-900/20"
              >
                Anterior
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="text-gray-400 hover:text-white"
            >
              Saltar tutorial
            </Button>
          </div>
          <Button
            onClick={handleNext}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {currentStep === steps.length - 1 ? 'Comenzar' : 'Siguiente'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}