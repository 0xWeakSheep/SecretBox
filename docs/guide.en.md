# SecretBox · Private feedback in a public inbox

A workshop attendee wants a shorter introduction and more time to code. The organizer needs to receive the suggestion without publishing it in a group chat. Delivery is visible on the local chain, while the private key unlocks the message.

## Try it with two roles

1. Start the project with [the local launcher](../README.md#本地运行). Use **中文** to switch to Chinese and **EN** to switch back. Click the keyhole to open the sample. This uses temporary keys and sends no transaction.
2. Select **Create inbox** as Lin Zhou. Name it “Workshop” and generate the keys. Open the inbox and select **Back up key**. The file contains the private key in plain text. Store it separately and never share it.
3. Share the inbox link. For a local demo, switch to Xiaoman and send a short suggestion using **Encrypt and send**.
4. Return to Lin Zhou. Refresh if needed, then select **Decrypt locally**. Use **Hide messages** to conceal the text again.
5. To try recovery, open the link in a separate browser profile on this computer. Select Lin Zhou and import the backup. A key for another inbox will be rejected.

## What remains visible?

The inbox name, public key, sender address, delivery time and ciphertext length are public. SecretBox does not provide anonymity. If the device and backup are both lost, the service cannot recover the key.

Demo accounts in one browser profile share storage. Switch profiles to test separate key stores. Use only fictional feedback.
