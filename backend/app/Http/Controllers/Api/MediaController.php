<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/*
 * Images for the public website, uploaded from the admin (a team photo, a
 * partner's logo) and served back at /api/media/<id>.<ext>.
 *
 * An upload is never stored as sent. It is decoded and RE-ENCODED with GD,
 * which does three jobs at once: anything that is not really an image fails
 * to decode and is refused; the camera's EXIF block (which can carry the GPS
 * position of the office or of someone's home) is dropped; and a 6000 px
 * phone photo is brought down to a size a web page can afford. An AVIF copy
 * is written beside it where the server's GD supports AVIF, because the
 * site's <Picture> component asks for "<same name>.avif" first.
 *
 * Files are named by a random UUID, never by the uploader's filename, so the
 * URL cannot be guessed and the same name is never reused for a different
 * picture; that is what makes the year-long cache safe.
 */
class MediaController extends Controller
{
    private const DISK = 'public';

    private const DIR = 'site';

    /** Longest side kept, in pixels. Twice the widest slot on the site. */
    private const MAX_SIDE = 2000;

    /** Refuse decoding anything bigger than this (a decompression bomb guard). */
    private const MAX_PIXELS = 40_000_000;

    private const NAME = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|avif)$/';

    /* ---- staff ---- */

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'file', 'mimes:jpeg,jpg,png,webp,avif', 'max:10240'],
        ]);

        $path = $request->file('image')->getRealPath();
        $size = @getimagesize($path);
        if (! $size || $size[0] * $size[1] > self::MAX_PIXELS) {
            return response()->json(['message' => 'That file is not an image this site can use, or it is far too large.'], 422);
        }

        $img = @imagecreatefromstring((string) file_get_contents($path));
        if (! $img) {
            return response()->json(['message' => 'That image could not be read. Try saving it again as a JPEG.'], 422);
        }

        $img = $this->fit($img);
        $hasAlpha = $this->hasTransparency($img);
        $id = (string) Str::uuid();
        $ext = $hasAlpha ? 'png' : 'jpg';

        ob_start();
        if ($hasAlpha) {
            imagesavealpha($img, true);
            imagepng($img, null, 8);
        } else {
            imageinterlace($img, true);
            imagejpeg($img, null, 82);
        }
        Storage::disk(self::DISK)->put(self::DIR."/{$id}.{$ext}", (string) ob_get_clean());

        if (function_exists('imageavif')) {
            ob_start();
            $ok = @imageavif($img, null, 55, 6);
            $avif = (string) ob_get_clean();
            if ($ok && $avif !== '') {
                Storage::disk(self::DISK)->put(self::DIR."/{$id}.avif", $avif);
            }
        }
        imagedestroy($img);

        return response()->json([
            'url' => "/api/media/{$id}.{$ext}",
            'width' => min($size[0], self::MAX_SIDE),
        ], 201);
    }

    /* ---- public ---- */

    public function show(string $file): Response
    {
        if (! preg_match(self::NAME, $file) || ! Storage::disk(self::DISK)->exists(self::DIR."/{$file}")) {
            abort(404);
        }

        $type = match (pathinfo($file, PATHINFO_EXTENSION)) {
            'png' => 'image/png',
            'avif' => 'image/avif',
            default => 'image/jpeg',
        };

        return response()->file(Storage::disk(self::DISK)->path(self::DIR."/{$file}"), [
            'Content-Type' => $type,
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }

    /* ---- helpers ---- */

    private function fit(\GdImage $img): \GdImage
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $scale = self::MAX_SIDE / max($w, $h);
        if ($scale >= 1) {
            return $img;
        }

        $out = imagecreatetruecolor((int) round($w * $scale), (int) round($h * $scale));
        imagealphablending($out, false);
        imagesavealpha($out, true);
        imagecopyresampled($out, $img, 0, 0, 0, 0, imagesx($out), imagesy($out), $w, $h);
        imagedestroy($img);

        return $out;
    }

    /** True when any sampled pixel is not fully opaque (a logo on transparency). */
    private function hasTransparency(\GdImage $img): bool
    {
        if (! imageistruecolor($img)) {
            return imagecolortransparent($img) >= 0;
        }
        $w = imagesx($img);
        $h = imagesy($img);
        $step = max(1, (int) floor(min($w, $h) / 64));
        for ($y = 0; $y < $h; $y += $step) {
            for ($x = 0; $x < $w; $x += $step) {
                if ((imagecolorat($img, $x, $y) >> 24) & 0x7F) {
                    return true;
                }
            }
        }

        return false;
    }
}
