<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['iso2','name','status','phone_code','iso3','region','subregion'])]
class Country extends Model
{
    //
}
