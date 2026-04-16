<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ContainerController extends Controller
{
    private $dummyData = [
        [
            "container_id" => "AA92831",
            "client_name" => "Logistics Nusantara",
            "waste_type" => "Normal",
            "weight_kg" => 2450,
            "condition" => "Bersih",
            "status" => "Active",
            "tracking_logs" => [
                ["location" => "Gudang Utama", "timestamp" => "2026-04-16 08:00:00", "description" => "Kontainer diterima dari klien"]
            ]
        ],
        [
            "container_id" => "AA10452",
            "client_name" => "BioTech Refineries",
            "waste_type" => "Kimia",
            "weight_kg" => 950, 
            "condition" => "Kotor",
            "status" => "Active",
            "tracking_logs" => [
                ["location" => "Fasilitas B3", "timestamp" => "2026-04-16 09:30:00", "description" => "Pemeriksaan radiasi dan kebocoran"]
            ]
        ],
        [
            "container_id" => "BB55601",
            "client_name" => "Surya Kencana PT",
            "waste_type" => "Normal",
            "weight_kg" => 3800,
            "condition" => "Bersih",
            "status" => "Archived",
            "tracking_logs" => [
                ["location" => "Pabrik Daur Ulang", "timestamp" => "2026-04-15 14:00:00", "description" => "Kontainer selesai dibersihkan"]
            ]
        ]
    ];

    // GET /api/containers (Menampilkan semua data)
    public function index()
    {
        return response()->json($this->dummyData, 200);
    }

    // POST /api/containers (Validasi Advanced & Simpan Data)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            // Regex: Harus persis 2 Huruf (A-Z) diikuti 5 Angka (0-9)
            'container_id' => ['required', 'regex:/^[A-Za-z]{2}[0-9]{5}$/'],
            'client_name' => 'required|string',
            'waste_type' => 'required|in:Normal,Kimia,Chemical',
            'weight_kg' => 'required|numeric|min:10|max:5000',
            'condition' => 'required|in:Bersih,Kotor'
        ]);

        // Conditional Validation (Jika Kimia, max 1000kg)
        $validator->after(function ($validator) use ($request) {
            $type = strtolower($request->waste_type);
            if (($type === 'chemical' || $type === 'kimia') && $request->weight_kg > 1000) {
                $validator->errors()->add('weight_kg', 'Kelebihan muatan! Berat limbah Kimia (Chemical) tidak boleh lebih dari 1000 kg.');
            }
        });

        // Cek jika validasi gagal
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validasi Gagal',
                'errors' => $validator->errors()
            ], 422); // HTTP 422 Unprocessable Entity
        }

        // Response jika Sukses (HTTP 201 Created)
        return response()->json([
            'message' => 'Kontainer berhasil disimpan (Dummy)',
            'data' => $request->all()
        ], 201);
    }

    // PATCH /api/containers/{id} (Update Partial ke Archived)
    public function archive($id)
    {
        return response()->json([
            'message' => "Status kontainer $id berhasil diubah menjadi Archived (Dummy)"
        ], 200);
    }

    // DELETE /api/containers/{id}
    public function destroy($id)
    {
        return response()->json([
            'message' => "Data kontainer $id berhasil dihapus dari sistem (Dummy)"
        ], 200);
    }

    // GET /api/containers/search?type=...&min_weight=...
    public function search(Request $request)
    {
        $type = $request->query('type');
        $minWeight = $request->query('min_weight');

        // Melakukan filter array manual
        $results = array_filter($this->dummyData, function($item) use ($type, $minWeight) {
            $match = true;
            
            // Cek filter tipe
            if ($type && $type !== 'Semua Tipe' && strtolower($item['waste_type']) !== strtolower($type)) {
                $match = false;
            }
            // Cek filter berat minimum
            if ($minWeight && $item['weight_kg'] < $minWeight) {
                $match = false;
            }

            return $match;
        });

        return response()->json(array_values($results), 200);
    }

    // GET /api/containers/{id}/logs (Nested Resource)
    public function logs($id)
    {
        // Cari kontainer berdasarkan ID
        foreach ($this->dummyData as $item) {
            if (strtoupper($item['container_id']) === strtoupper($id)) {
                return response()->json($item['tracking_logs'], 200);
            }
        }

        // Jika tidak ketemu (HTTP 404 Not Found)
        return response()->json([
            'message' => "Log perjalanan untuk kontainer $id tidak ditemukan"
        ], 404);
    }
}