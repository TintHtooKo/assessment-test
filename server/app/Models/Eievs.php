<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['user_id','title','slug','source_type','video','thumbnail','duration', 'status',])]
class Eievs extends Model
{
    public function user(){
        return $this->belongsTo(User::class);
    }
}
