import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { HuggingFaceService } from '../hugface/hugging.service';

export interface PetUpdateData {
  id?: string;
  name?: string;
  microchip?: string;
  geometry?: string;
}

@Injectable()
export class PetsService {
  constructor(
    private prisma: PrismaService,
    private huggingFaceService: HuggingFaceService,
  ) {}

  async generateBounties(prompt: string) {
    const responseText: string = String(
      await this.huggingFaceService.generateResponse(prompt),
    );

    return { result: responseText };
  }

  async analyzePet(
    prompt: string,
    imageData: string | undefined,
    petData: PetUpdateData,
  ) {
    const reportText: string = String(
      await this.huggingFaceService.generateResponse(prompt, imageData),
    );

    if (petData?.id) {
      try {
        await this.prisma.pet.update({
          where: { id: petData.id },
          data: {
            microchipId: petData.microchip,
            geometry: petData.geometry ? JSON.parse(petData.geometry) : undefined,
            ...(imageData && { nosePrintUrl: imageData }),
          },
        });
      } catch {
        console.log(
          'Note: Pet ID not found in database, skipping Prisma update.',
        );
      }
    }

    return { report: reportText };
  }

  async findAll() {
    return this.prisma.pet.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }
}
