<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('country_id')->nullable()->constrained('countries')->nullOnDelete();

            $table->string('round', 32)->unique(); 
            $table->string('race');
            $table->string('slug')->unique();

            $table->enum('sport', ['ENDURANCE','JUMPING','FLAT RACING','CAMEL RACING'])->index();

            $table->enum('tab', ['UPCOMING','PASSED','RIDERS CLIPS'])->default('UPCOMING')->index();

            $table->date('start_date')->index();
            $table->date('end_date')->nullable();
            $table->string('category'); // e.g. "CEI2* 120 CIM · CEI1* 100 +2"

            $table->enum('status', ['NEXT RACE', 'UPCOMING','COMPLETED'])->default('UPCOMING')->index();

            $table->string('season', 32)->default('2026/27')->index();
            $table->enum('publish_status', ['draft', 'published'])->default('published')->index();

            $table->timestamps();

            $table->index(['sport', 'tab', 'start_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
