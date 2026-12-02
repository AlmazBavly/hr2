'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Shield, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface TwoFactorAuthProps {
  isEnabled: boolean
  onEnable: (code: string) => Promise<void>
  onDisable: (code: string) => Promise<void>
  onGenerateQrCode: () => Promise<{ qrCodeUrl: string; secret: string }>
}

export function TwoFactorAuth({
  isEnabled: initialIsEnabled,
  onEnable,
  onDisable,
  onGenerateQrCode,
}: TwoFactorAuthProps) {
  const [isEnabled, setIsEnabled] = useState(initialIsEnabled)
  const [isLoading, setIsLoading] = useState(false)
  const [showSetup, setShowSetup] = useState(false)
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)
  const [secret, setSecret] = useState<string | null>(null)
  const [verificationCode, setVerificationCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleToggle = async (checked: boolean) => {
    if (checked && !isEnabled) {
      // Включаем 2FA
      setIsLoading(true)
      try {
        const result = await onGenerateQrCode()
        setQrCodeUrl(result.qrCodeUrl)
        setSecret(result.secret)
        setShowSetup(true)
      } catch (err) {
        toast({
          title: 'Ошибка',
          description: err instanceof Error ? err.message : 'Не удалось настроить 2FA',
          variant: 'destructive',
        })
        setIsLoading(false)
      }
    } else if (!checked && isEnabled) {
      // Выключаем 2FA - требуется код подтверждения
      setShowSetup(true)
    }
  }

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Введите 6-значный код')
      return
    }

    setError(null)
    setIsLoading(true)

    try {
      if (!isEnabled) {
        // Включаем 2FA
        await onEnable(verificationCode)
        setIsEnabled(true)
        toast({
          title: '2FA включена',
          description: 'Двухфакторная аутентификация успешно активирована',
          variant: 'success',
        })
      } else {
        // Выключаем 2FA
        await onDisable(verificationCode)
        setIsEnabled(false)
        toast({
          title: '2FA выключена',
          description: 'Двухфакторная аутентификация отключена',
          variant: 'info',
        })
      }
      setShowSetup(false)
      setVerificationCode('')
      setQrCodeUrl(null)
      setSecret(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неверный код подтверждения')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelSetup = () => {
    setShowSetup(false)
    setVerificationCode('')
    setError(null)
    setQrCodeUrl(null)
    setSecret(null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          <CardTitle>Двухфакторная аутентификация</CardTitle>
        </div>
        <CardDescription>
          Добавьте дополнительный уровень безопасности для вашего аккаунта
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="2fa-toggle" className="text-base">
              {isEnabled ? '2FA включена' : 'Включить 2FA'}
            </Label>
            <p className="text-sm text-muted-foreground">
              {isEnabled
                ? 'Ваш аккаунт защищен двухфакторной аутентификацией'
                : 'Используйте приложение-аутентификатор для дополнительной защиты'}
            </p>
          </div>
          <Switch
            id="2fa-toggle"
            checked={isEnabled}
            onCheckedChange={handleToggle}
            disabled={isLoading || showSetup}
          />
        </div>

        {showSetup && (
          <div className="space-y-4 pt-4 border-t">
            {!isEnabled && qrCodeUrl && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Отсканируйте QR-код с помощью приложения-аутентификатора (Google Authenticator,
                    Authy и т.д.)
                  </AlertDescription>
                </Alert>

                <div className="flex justify-center">
                  <div className="p-4 bg-white rounded-lg border">
                    <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                  </div>
                </div>

                {secret && (
                  <div className="space-y-2">
                    <Label>Или введите секретный ключ вручную:</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={secret}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(secret)
                          toast({
                            title: 'Скопировано',
                            description: 'Секретный ключ скопирован в буфер обмена',
                          })
                        }}
                      >
                        Копировать
                      </Button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Введите код подтверждения</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '')
                      setVerificationCode(value)
                      setError(null)
                    }}
                    placeholder="000000"
                    className="text-center text-lg font-mono tracking-widest"
                    disabled={isLoading}
                  />
                  {error && <p className="text-sm text-destructive">{error}</p>}
                </div>
              </div>
            )}

            {isEnabled && (
              <div className="space-y-2">
                <Label>Введите код подтверждения для отключения 2FA</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    setVerificationCode(value)
                    setError(null)
                  }}
                  placeholder="000000"
                  className="text-center text-lg font-mono tracking-widest"
                  disabled={isLoading}
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button onClick={handleVerifyCode} disabled={isLoading || !verificationCode}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Проверка...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    {isEnabled ? 'Отключить 2FA' : 'Подтвердить и включить'}
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleCancelSetup} disabled={isLoading}>
                Отмена
              </Button>
            </div>
          </div>
        )}

        {isEnabled && !showSetup && (
          <Alert className="bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-900 dark:text-green-100">
              Двухфакторная аутентификация активна. При входе в систему вам потребуется код из
              приложения-аутентификатора.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

