<?php

/*
|--------------------------------------------------------------------------
| Validation Language Lines (Macedonian)
|--------------------------------------------------------------------------
|
| The rules the portal uses today. Any rule missing here falls back to the
| English line in lang/en/validation.php; add its translation when you
| start using a new rule.
|
*/

return [

    'accepted' => 'Мора да го прифатите полето :attribute.',
    'between' => [
        'array' => 'Полето :attribute мора да има помеѓу :min и :max ставки.',
        'file' => 'Датотеката :attribute мора да биде помеѓу :min и :max килобајти.',
        'numeric' => 'Полето :attribute мора да биде помеѓу :min и :max.',
        'string' => 'Полето :attribute мора да има помеѓу :min и :max знаци.',
    ],
    'boolean' => 'Полето :attribute мора да биде точно или неточно.',
    'confirmed' => 'Потврдата за :attribute не се совпаѓа.',
    'current_password' => 'Лозинката не е точна.',
    'date' => 'Полето :attribute мора да биде валиден датум.',
    'email' => 'Полето :attribute мора да биде валидна е-пошта.',
    'exists' => 'Избраната вредност за :attribute не е валидна.',
    'image' => 'Полето :attribute мора да биде слика.',
    'in' => 'Избраната вредност за :attribute не е валидна.',
    'integer' => 'Полето :attribute мора да биде цел број.',
    'lowercase' => 'Полето :attribute мора да биде со мали букви.',
    'max' => [
        'array' => 'Полето :attribute може да има најмногу :max ставки.',
        'file' => 'Датотеката :attribute не смее да биде поголема од :max килобајти.',
        'numeric' => 'Полето :attribute не смее да биде поголемо од :max.',
        'string' => 'Полето :attribute може да има најмногу :max знаци.',
    ],
    'mimes' => 'Полето :attribute мора да биде датотека од тип: :values.',
    'min' => [
        'array' => 'Полето :attribute мора да има најмалку :min ставки.',
        'file' => 'Датотеката :attribute мора да биде најмалку :min килобајти.',
        'numeric' => 'Полето :attribute мора да биде најмалку :min.',
        'string' => 'Полето :attribute мора да има најмалку :min знаци.',
    ],
    'numeric' => 'Полето :attribute мора да биде број.',
    'password' => [
        'letters' => 'Полето :attribute мора да содржи најмалку една буква.',
        'mixed' => 'Полето :attribute мора да содржи најмалку една голема и една мала буква.',
        'numbers' => 'Полето :attribute мора да содржи најмалку една бројка.',
        'symbols' => 'Полето :attribute мора да содржи најмалку еден симбол.',
        'uncompromised' => 'Оваа лозинка се појавила при протекување податоци. Изберете друга лозинка.',
    ],
    'regex' => 'Форматот на полето :attribute не е валиден.',
    'required' => 'Полето :attribute е задолжително.',
    'string' => 'Полето :attribute мора да биде текст.',
    'unique' => 'Вредноста за :attribute веќе се користи.',

    'custom' => [
        'privacy' => [
            'accepted' => 'Мора да се согласите со политиката за приватност.',
        ],
    ],

    'attributes' => [
        'name' => 'име и презиме',
        'email' => 'е-пошта',
        'password' => 'лозинка',
        'phone' => 'телефон',
        'privacy' => 'политика за приватност',
        'code' => 'код',
        'recovery_code' => 'код за обнова',
        'locale' => 'јазик',
        'total_capital_eur' => 'вкупен капитал',
        'allocations' => 'распределба',
    ],

];
