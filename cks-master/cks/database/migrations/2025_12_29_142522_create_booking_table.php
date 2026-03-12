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
        Schema::create('bookings', function (Blueprint $table) {
            $table->increments('bookingId'); // INT AUTO_INCREMENT PRIMARY KEY
            $table->string('clientName', 45);
            $table->dateTime('scheduleTime');
            $table->string('serviceType', 250);
            $table->string('primaryPhone', 100);
            $table->string('secondaryPhone', 100)->nullable();
            $table->string('email', 45)->nullable();
            $table->text('notes')->nullable(); // Added notes column
            $table->timestamps();
            
            // Consider adding indexes for better performance
            $table->index('scheduleTime');
            $table->index('clientName');
        });
            
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking');
    }
};
