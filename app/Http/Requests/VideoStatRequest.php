<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class VideoStatRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $count = ['nullable', 'integer', 'min:0', 'max:999999999999'];

        return [
            'recorded_on' => ['required', 'date', 'before_or_equal:today'],
            'views' => ['required', 'integer', 'min:0', 'max:999999999999'],
            'likes' => $count,
            'comments' => $count,
            'shares' => $count,
            'saves' => $count,
        ];
    }

    /**
     * @return array<string, int|string>
     */
    public function stats(): array
    {
        $data = $this->validated();

        foreach (['likes', 'comments', 'shares', 'saves'] as $key) {
            $data[$key] = (int) ($data[$key] ?? 0);
        }

        return $data;
    }
}
