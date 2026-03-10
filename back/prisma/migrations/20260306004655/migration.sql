/*
  Warnings:

  - You are about to drop the column `tipo_usuario` on the `usuario` table. All the data in the column will be lost.
  - The `ativo` column on the `usuario` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "TipoUsuario" AS ENUM ('ADMIN', 'USER');

-- AlterTable
ALTER TABLE "usuario" DROP COLUMN "tipo_usuario",
ADD COLUMN     "tipoUsuario" "TipoUsuario" NOT NULL DEFAULT 'USER',
DROP COLUMN "ativo",
ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT true;
