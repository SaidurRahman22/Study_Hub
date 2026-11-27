<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * The public website's text, as the admin last saved it.
 *
 * Every save is a NEW row, so the table is the edit history: the newest row
 * is what the site shows, and "undo" is copying an older row forward. The
 * body is stored as text, not a JSON column, on purpose: MySQL's JSON type
 * re-sorts object keys and Postgres's jsonb does too, and the editor's
 * sections read best in the order they were written.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_contents', function (Blueprint $table) {
            $table->id();
            $table->longText('content');
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            // "Restored from version 12", or null for an ordinary save
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_contents');
    }
};
