import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const getMaterials = async (req: Request, res: Response) => {
  try {
    const materials = await prisma.material.findMany({
      include: { module: true },
      orderBy: { id: "desc" },
    });
    res.json({ data: materials });
  } catch (error) {
    console.error("GET Materials Error:", error);
    res.status(500).json({ error: "Gagal mengambil data materi" });
  }
};

export const createMaterial = async (req: Request, res: Response) => {
  try {
    const {
      module_id,
      name,
      type,
      url,
      instructor,
      size,
      duration,
      pages,
      status,
    } = req.body;

    if (!module_id || !name) {
      return res
        .status(400)
        .json({ error: "Module ID dan Nama materi wajib diisi" });
    }

    const newMaterial = await prisma.material.create({
      data: {
        module_id,
        name,
        type: type || "video",
        // PERBAIKAN: Bersihkan spasi berlebih pada URL dari input admin
        url: typeof url === "string" ? url.trim() : url || null,
        instructor: instructor || "Admin",
        size: size || "10 MB",
        duration: duration !== undefined ? parseInt(duration, 10) || 0 : 0,
        pages: pages !== undefined ? parseInt(pages, 10) || null : null,
        status: status || "published",
        upload_date: new Date(),
      },
    });
    res.status(201).json({ data: newMaterial });
  } catch (error) {
    console.error("Create Material Error:", error);
    res.status(500).json({ error: "Gagal membuat materi baru" });
  }
};

export const updateMaterial = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    // CLEAN CODE: Pilih field yang diizinkan untuk mencegah Mass Assignment vulnerability
    const { name, type, url, instructor, size, duration, pages, status } =
      req.body;

    const updatedMaterial = await prisma.material.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        // PERBAIKAN: Bersihkan spasi berlebih pada URL saat update
        ...(url !== undefined && {
          url: typeof url === "string" ? url.trim() : url,
        }),
        ...(instructor && { instructor }),
        ...(size && { size }),
        ...(duration !== undefined && {
          duration: parseInt(duration, 10) || 0,
        }),
        ...(pages !== undefined && { pages: parseInt(pages, 10) || null }),
        ...(status && { status }),
      },
    });
    res.json({ data: updatedMaterial });
  } catch (error) {
    console.error("Update Material Error:", error);
    res.status(500).json({ error: "Gagal memperbarui materi" });
  }
};

export const deleteMaterial = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id))
      return res.status(400).json({ error: "Format ID tidak valid" });

    await prisma.material.delete({
      where: { id },
    });
    res.json({ message: "Materi berhasil dihapus" });
  } catch (error) {
    console.error("Delete Material Error:", error);
    res.status(500).json({ error: "Gagal menghapus materi" });
  }
};
