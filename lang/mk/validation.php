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
    'after' => 'Полето :attribute мора да биде датум по :date.',
    'after_or_equal' => 'Полето :attribute мора да биде датум по или еднаков на :date.',
    'array' => 'Полето :attribute мора да биде листа.',
    'before' => 'Полето :attribute мора да биде датум пред :date.',
    'before_or_equal' => 'Полето :attribute мора да биде датум пред или еднаков на :date.',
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
    'date_format' => 'Полето :attribute мора да биде во формат :format.',
    'decimal' => 'Полето :attribute мора да има :decimal децимални места.',
    'different' => 'Полињата :attribute и :other мора да бидат различни.',
    'digits' => 'Полето :attribute мора да има :digits цифри.',
    'digits_between' => 'Полето :attribute мора да има помеѓу :min и :max цифри.',
    'distinct' => 'Полето :attribute има вредност што се повторува.',
    'email' => 'Полето :attribute мора да биде валидна е-пошта.',
    'enum' => 'Избраната вредност за :attribute не е валидна.',
    'exists' => 'Избраната вредност за :attribute не е валидна.',
    'extensions' => 'Полето :attribute мора да има една од следниве екстензии: :values.',
    'file' => 'Полето :attribute мора да биде датотека.',
    'filled' => 'Полето :attribute мора да има вредност.',
    'gt' => [
        'array' => 'Полето :attribute мора да има повеќе од :value ставки.',
        'file' => 'Полето :attribute мора да биде поголемо од :value килобајти.',
        'numeric' => 'Полето :attribute мора да биде поголемо од :value.',
        'string' => 'Полето :attribute мора да има повеќе од :value знаци.',
    ],
    'gte' => [
        'array' => 'Полето :attribute мора да има :value или повеќе ставки.',
        'file' => 'Полето :attribute мора да биде најмалку :value килобајти.',
        'numeric' => 'Полето :attribute мора да биде најмалку :value.',
        'string' => 'Полето :attribute мора да има најмалку :value знаци.',
    ],
    'image' => 'Полето :attribute мора да биде слика.',
    'in' => 'Избраната вредност за :attribute не е валидна.',
    'integer' => 'Полето :attribute мора да биде цел број.',
    'list' => 'Полето :attribute мора да биде листа.',
    'lowercase' => 'Полето :attribute мора да биде со мали букви.',
    'lt' => [
        'array' => 'Полето :attribute мора да има помалку од :value ставки.',
        'file' => 'Полето :attribute мора да биде помало од :value килобајти.',
        'numeric' => 'Полето :attribute мора да биде помало од :value.',
        'string' => 'Полето :attribute мора да има помалку од :value знаци.',
    ],
    'lte' => [
        'array' => 'Полето :attribute не смее да има повеќе од :value ставки.',
        'file' => 'Полето :attribute мора да биде најмногу :value килобајти.',
        'numeric' => 'Полето :attribute мора да биде најмногу :value.',
        'string' => 'Полето :attribute мора да има најмногу :value знаци.',
    ],
    'max' => [
        'array' => 'Полето :attribute може да има најмногу :max ставки.',
        'file' => 'Датотеката :attribute не смее да биде поголема од :max килобајти.',
        'numeric' => 'Полето :attribute не смее да биде поголемо од :max.',
        'string' => 'Полето :attribute може да има најмногу :max знаци.',
    ],
    'mimes' => 'Полето :attribute мора да биде датотека од тип: :values.',
    'mimetypes' => 'Полето :attribute мора да биде датотека од тип: :values.',
    'min' => [
        'array' => 'Полето :attribute мора да има најмалку :min ставки.',
        'file' => 'Датотеката :attribute мора да биде најмалку :min килобајти.',
        'numeric' => 'Полето :attribute мора да биде најмалку :min.',
        'string' => 'Полето :attribute мора да има најмалку :min знаци.',
    ],
    'multiple_of' => 'Полето :attribute мора да биде множител на :value.',
    'not_in' => 'Избраната вредност за :attribute не е валидна.',
    'numeric' => 'Полето :attribute мора да биде број.',
    'password' => [
        'letters' => 'Полето :attribute мора да содржи најмалку една буква.',
        'mixed' => 'Полето :attribute мора да содржи најмалку една голема и една мала буква.',
        'numbers' => 'Полето :attribute мора да содржи најмалку една бројка.',
        'symbols' => 'Полето :attribute мора да содржи најмалку еден симбол.',
        'uncompromised' => 'Оваа лозинка се појавила при протекување податоци. Изберете друга лозинка.',
    ],
    'present' => 'Полето :attribute мора да постои.',
    'prohibited' => 'Полето :attribute не е дозволено.',
    'regex' => 'Форматот на полето :attribute не е валиден.',
    'required' => 'Полето :attribute е задолжително.',
    'required_if' => 'Полето :attribute е задолжително кога :other е :value.',
    'required_unless' => 'Полето :attribute е задолжително освен ако :other е во :values.',
    'required_with' => 'Полето :attribute е задолжително кога е внесено :values.',
    'required_with_all' => 'Полето :attribute е задолжително кога се внесени :values.',
    'required_without' => 'Полето :attribute е задолжително кога не е внесено :values.',
    'required_without_all' => 'Полето :attribute е задолжително кога не е внесено ниедно од :values.',
    'same' => 'Полињата :attribute и :other мора да се совпаѓаат.',
    'size' => [
        'array' => 'Полето :attribute мора да содржи :size ставки.',
        'file' => 'Полето :attribute мора да биде :size килобајти.',
        'numeric' => 'Полето :attribute мора да биде :size.',
        'string' => 'Полето :attribute мора да има :size знаци.',
    ],
    'string' => 'Полето :attribute мора да биде текст.',
    'unique' => 'Вредноста за :attribute веќе се користи.',
    'uploaded' => 'Полето :attribute не успеа да се прикачи.',
    'url' => 'Полето :attribute мора да биде валиден URL.',
    'uuid' => 'Полето :attribute мора да биде валиден UUID.',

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
        'allocations.*.category_id' => 'категорија',
        'allocations.*.percent' => 'процент',
        'password_confirmation' => 'потврда на лозинка',
        'current_password' => 'моментална лозинка',
    ],

];
