<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title','desc','slug','image','status','user_id'])]
class News extends Model
{
    public function user(){
        return $this->belongsTo(User::class);
    }
}
