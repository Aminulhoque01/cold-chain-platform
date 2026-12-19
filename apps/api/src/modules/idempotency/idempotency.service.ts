
import { createHash } from "crypto";
import { ClientSession } from "mongoose";

import Idempotency from "./idempotency.model";
import { IdempotencyStatus } from "./idempotency.interface";

interface ICreateIdempotencyPayload {
  key: string;
  scope: string;
  resourceId: string;
  requestHash: string;
}

interface ICompleteIdempotencyPayload {
  key: string;
  scope: string;
  responseStatus: number;
  responseBody: Record<string, unknown>;
}

class IdempotencyService {
  // Generate SHA-256 request hash
  generateRequestHash(payload: unknown): string {
    const requestData = JSON.stringify(payload);

    return createHash("sha256")
      .update(requestData)
      .digest("hex");
  }

  // Find existing idempotency record
  async findByKey(
    key: string,
    scope: string,
    session?: ClientSession
  ) {
    const query = Idempotency.findOne({
      key,
      scope,
      expiresAt: { $gt: new Date() },
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Create a new processing record
  async createProcessingRecord(
    payload: ICreateIdempotencyPayload,
    session?: ClientSession
  ) {
    const record = {
      key: payload.key,
      scope: payload.scope,
      resourceId: payload.resourceId,
      requestHash: payload.requestHash,
      status: IdempotencyStatus.PROCESSING,
      expiresAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    };

    const [createdRecord] = await Idempotency.create(
      [record],
      session ? { session } : {}
    );

    return createdRecord;
  }

  // Mark request as completed and save response
  async completeRequest(
    payload: ICompleteIdempotencyPayload,
    session?: ClientSession
  ) {
    const query = Idempotency.findOneAndUpdate(
      {
        key: payload.key,
        scope: payload.scope,
        status: IdempotencyStatus.PROCESSING,
      },
      {
        $set: {
          status: IdempotencyStatus.COMPLETED,
          responseStatus: payload.responseStatus,
          responseBody: payload.responseBody,
        },
      },
     {
        returnDocument: "after",
        runValidators: true,
        ...(session ? { session } : {}),
      }
    );

    const updatedRecord = await query;

    if (!updatedRecord) {
      throw new Error(
        "Idempotency record not found or already completed"
      );
    }

    return updatedRecord;
  }
}

export default new IdempotencyService();
