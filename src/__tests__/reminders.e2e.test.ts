import { afterAll, beforeEach, describe, expect, it } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";
import prisma from "../lib/prisma.js";

const createToken = (userId: string) => {
  return jwt.sign(
    {
      sub: {
        id: userId,
      },
    },
    process.env.JWT_SECRET || "supersecret"
  );
};

const futureDate = () => {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString();
};

describe("Reminders API", () => {
  const userToken = createToken("user-1");
  const otherUserToken = createToken("user-2");

  beforeEach(async () => {
    await prisma.reminder.deleteMany();
  });

  afterAll(async () => {
    await prisma.reminder.deleteMany();
    await prisma.$disconnect();
  });

  it("create → list → get → update → cancel happy path", async () => {
    const createRes = await request(app)
      .post("/api-hamsa-reminders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Test reminder",
        body: "Test body",
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        fireAt: futureDate(),
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);

    const reminderId = createRes.body.data.id;

    const listRes = await request(app)
      .get("/api-hamsa-reminders")
      .set("Authorization", `Bearer ${userToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);

    const getRes = await request(app)
      .get(`/api-hamsa-reminders/${reminderId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.data.id).toBe(reminderId);

    const updateRes = await request(app)
      .patch(`/api-hamsa-reminders/${reminderId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Updated reminder",
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.title).toBe("Updated reminder");

    const deleteRes = await request(app)
      .delete(`/api-hamsa-reminders/${reminderId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);
  });

  it("rejects requests without auth token", async () => {
    const res = await request(app)
      .get("/api-hamsa-reminders");

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("rejects invalid validation input", async () => {
    const res = await request(app)
      .post("/api-hamsa-reminders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "",
        projectId: "not-a-uuid",
        fireAt: "wrong-date",
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("can't see another user's reminder", async () => {
    const reminder = await prisma.reminder.create({
      data: {
        userId: "user-2",
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        title: "Other user reminder",
        body: "Secret",
        fireAt: new Date(futureDate()),
      },
    });

    const res = await request(app)
      .get(`/api-hamsa-reminders/${reminder.id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(404);
  });

  it("rejects PATCH after reminder is FIRED", async () => {
    const createRes = await request(app)
      .post("/api-hamsa-reminders")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Will be fired",
        body: "Test",
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        fireAt: futureDate(),
      });

    const reminderId = createRes.body.data.id;

    await prisma.reminder.update({
      where: {
        id: reminderId,
      },
      data: {
        status: "FIRED",
      },
    });

    const patchRes = await request(app)
      .patch(`/api-hamsa-reminders/${reminderId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Should fail",
      });

    expect(patchRes.status).toBe(400);
    expect(patchRes.body.success).toBe(false);
  });
});