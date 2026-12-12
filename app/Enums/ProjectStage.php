<?php

namespace App\Enums;

/**
 * REM Group project flow, used for property projects only (projects.stage).
 */
enum ProjectStage: string
{
    case Identification = 'identification';
    case Acquisition = 'acquisition';
    case RenovationFurnishing = 'renovation_furnishing';
    case ManagementRental = 'management_rental';
    case IncomeReturn = 'income_return';
}
