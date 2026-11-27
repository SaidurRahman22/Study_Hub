<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/*
 * The website's text: read by every visitor, written from the admin.
 *
 * Until the admin has saved once there is no row, and GET answers 204; the
 * site then shows the copy built into it (content/site-content.json). After
 * the first save the database copy wins, and the built-in file is only the
 * fallback for keys the saved copy does not have yet (the site deep-merges
 * the two, so a section added in code still appears before anyone saves it).
 *
 * The body is read RAW rather than through $request->input(): Laravel's
 * TrimStrings and ConvertEmptyStringsToNull middleware would otherwise turn
 * every deliberately empty field into null and strip editors' spacing.
 */
class ContentController extends Controller
{
    /** Kept versions. Older ones are pruned on save. */
    private const KEEP = 60;

    /** A whole site's text is ~110 KB today; this leaves room to grow. */
    private const MAX_BYTES = 2_000_000;

    /** Sections the site cannot render without. */
    private const REQUIRED = ['global', 'home', 'about', 'contact', 'footer', 'legal'];

    /* ---- public ---- */

    public function show(): Response|JsonResponse
    {
        $row = SiteContent::current();
        if (! $row) {
            // Nothing saved yet: the site uses its built-in copy. A 204, not
            // a 404, so every visitor's console is not marked with an error.
            return response()->noContent();
        }

        return response($row->content, 200, [
            'Content-Type' => 'application/json; charset=utf-8',
            // A visitor should see an edit on their next page load.
            'Cache-Control' => 'no-cache',
            'X-Content-Version' => (string) $row->id,
        ]);
    }

    /* ---- staff ---- */

    public function update(Request $request): JsonResponse
    {
        $raw = $request->getContent();
        if (strlen($raw) > self::MAX_BYTES) {
            return response()->json(['message' => 'That is too much text to save in one go.'], 413);
        }

        $body = json_decode($raw, true);
        $content = is_array($body) ? ($body['content'] ?? null) : null;
        if (! is_array($content) || array_is_list($content)) {
            return response()->json(['message' => 'Expected {"content": { ...the site text... }}.'], 422);
        }

        foreach (self::REQUIRED as $key) {
            if (! isset($content[$key]) || ! is_array($content[$key])) {
                return response()->json(['message' => "The \"{$key}\" section is missing."], 422);
            }
        }

        if ($bad = $this->findUnsafe($content)) {
            return response()->json([
                'message' => "The field {$bad} holds a link this site will not follow (javascript:, data: or vbscript:).",
            ], 422);
        }

        $row = SiteContent::create([
            'content' => json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'updated_by' => $request->user()->id,
        ]);
        $this->prune();

        return response()->json($this->present($row->load('editor')), 201);
    }

    public function versions(): JsonResponse
    {
        $rows = SiteContent::with('editor')->latest('id')->limit(self::KEEP)
            ->get(['id', 'updated_by', 'note', 'created_at']);

        return response()->json($rows->map(fn (SiteContent $r) => $this->present($r))->values());
    }

    /** Undo: copy an older version forward, so the history stays linear. */
    public function restore(Request $request, SiteContent $version): JsonResponse
    {
        $row = SiteContent::create([
            'content' => $version->content,
            'updated_by' => $request->user()->id,
            'note' => "Restored from version {$version->id}",
        ]);
        $this->prune();

        return response()->json($this->present($row->load('editor')), 201);
    }

    /* ---- helpers ---- */

    private function present(SiteContent $r): array
    {
        return [
            'id' => $r->id,
            'saved_at' => $r->created_at?->toIso8601String(),
            'saved_by' => $r->editor?->name ?: $r->editor?->email,
            'note' => $r->note,
        ];
    }

    /**
     * Every string in the content is checked, because any of them may end up
     * in an href or a src. RichText sanitises HTML on the client; this stops a
     * bare javascript: URL that never passes through RichText at all.
     * Returns the dotted path of the first offender, or null.
     */
    private function findUnsafe(array $node, string $path = ''): ?string
    {
        foreach ($node as $key => $value) {
            $here = $path === '' ? (string) $key : "{$path}.{$key}";
            if (is_array($value)) {
                if ($found = $this->findUnsafe($value, $here)) {
                    return $found;
                }
            } elseif (is_string($value)) {
                // Browsers ignore whitespace and control characters inside a
                // scheme ("java\tscript:"), so strip them before looking.
                $squashed = strtolower((string) preg_replace('/[\x00-\x20]+/', '', $value));
                if (preg_match('/^(javascript|data|vbscript):/', $squashed)
                    || preg_match('/(href|src)=["\']?(javascript|data|vbscript):/', $squashed)) {
                    return $here;
                }
            }
        }

        return null;
    }

    private function prune(): void
    {
        $keepFrom = SiteContent::query()->latest('id')->skip(self::KEEP - 1)->value('id');
        if ($keepFrom) {
            SiteContent::query()->where('id', '<', $keepFrom)->delete();
        }
    }
}
