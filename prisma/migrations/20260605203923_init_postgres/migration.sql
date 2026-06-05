-- CreateTable
CREATE TABLE "GardenProfile" (
    "id" SERIAL NOT NULL,
    "address" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "climateZone" TEXT,
    "orientation" TEXT NOT NULL DEFAULT 'mixed',
    "gardenSize" TEXT NOT NULL DEFAULT 'medium',
    "soilType" TEXT NOT NULL DEFAULT 'loamy',
    "experienceLevel" TEXT NOT NULL DEFAULT 'beginner',
    "weeklyHours" INTEGER NOT NULL DEFAULT 4,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GardenProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Seed" (
    "id" SERIAL NOT NULL,
    "plantName" TEXT NOT NULL,
    "variety" TEXT,
    "yearPurchased" INTEGER,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'have_seeds',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Seed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlantingLog" (
    "id" SERIAL NOT NULL,
    "seedId" INTEGER NOT NULL,
    "plantedDate" TIMESTAMP(3) NOT NULL,
    "area" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlantingLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HarvestLog" (
    "id" SERIAL NOT NULL,
    "plantingLogId" INTEGER NOT NULL,
    "harvestedDate" TIMESTAMP(3) NOT NULL,
    "quantity" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HarvestLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaskLog" (
    "id" SERIAL NOT NULL,
    "weekendDate" TIMESTAMP(3) NOT NULL,
    "taskName" TEXT NOT NULL,
    "area" TEXT,
    "category" TEXT NOT NULL,
    "priority" TEXT NOT NULL,
    "durationMins" INTEGER,
    "instructions" TEXT,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WinterChecklist" (
    "id" SERIAL NOT NULL,
    "taskName" TEXT NOT NULL,
    "description" TEXT,
    "timing" TEXT,
    "category" TEXT NOT NULL DEFAULT 'other',
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "isCustom" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WinterChecklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GardenBed" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "widthFt" DOUBLE PRECISION NOT NULL,
    "lengthFt" DOUBLE PRECISION NOT NULL,
    "orientation" TEXT NOT NULL DEFAULT 'mixed',
    "sunlight" TEXT NOT NULL DEFAULT 'full_sun',
    "soilType" TEXT NOT NULL DEFAULT 'loamy',
    "raised" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "colorHex" TEXT NOT NULL DEFAULT '#4a7c59',
    "positionX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "positionY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GardenBed_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteLayout" (
    "id" SERIAL NOT NULL,
    "propertyWidthFt" DOUBLE PRECISION NOT NULL DEFAULT 60,
    "propertyLengthFt" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "houseWidthFt" DOUBLE PRECISION,
    "houseLengthFt" DOUBLE PRECISION,
    "housePositionX" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "housePositionY" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteLayout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AICache" (
    "id" SERIAL NOT NULL,
    "cacheKey" TEXT NOT NULL,
    "feature" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AICache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AICache_cacheKey_key" ON "AICache"("cacheKey");

-- AddForeignKey
ALTER TABLE "PlantingLog" ADD CONSTRAINT "PlantingLog_seedId_fkey" FOREIGN KEY ("seedId") REFERENCES "Seed"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HarvestLog" ADD CONSTRAINT "HarvestLog_plantingLogId_fkey" FOREIGN KEY ("plantingLogId") REFERENCES "PlantingLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;
