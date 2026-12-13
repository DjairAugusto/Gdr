<?php

namespace App\Support;

use App\Models\ConviteUsuario;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class UserInvitationService
{
    public function send(User $user): string
    {
        $token = Str::random(64);

        ConviteUsuario::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addHours(72),
        ]);

        $frontendUrl = rtrim((string) env('FRONTEND_URL', config('app.url')), '/');
        $invitationUrl = $frontendUrl.'/convite?token='.urlencode($token).'&email='.urlencode($user->email);
        $message = "Olá, {$user->name}.\n\nVocê foi convidado para o Governance Hub. Defina sua senha neste link, válido por 72 horas:\n{$invitationUrl}";

        Mail::raw($message, static function ($mail) use ($user): void {
            $mail->to($user->email)->subject('Convite para o Governance Hub');
        });

        return (string) config('mail.default');
    }
}
