const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require("discord.js");

const transcript = require("discord-html-transcripts");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const TOKEN = process.env.TOKEN;

client.once("ready", () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.content === "!painel") {

    const embed = new EmbedBuilder()
      .setTitle("🎫 Sistema de Ticket")
      .setDescription("Clique no botão abaixo para abrir um ticket.")
      .setColor("Red");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("criar_ticket")
        .setLabel("Abrir Ticket")
        .setStyle(ButtonStyle.Primary)
    );

    await message.channel.send({ embeds: [embed], components: [row] });
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  // 🔹 Criar Ticket
  if (interaction.customId === "criar_ticket") {

    const canal = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages
          ]
        }
      ]
    });

    const botoes = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("assumir")
        .setLabel("Assumir")
        .setStyle(ButtonStyle.Success),

      new ButtonBuilder()
        .setCustomId("fechar")
        .setLabel("Fechar")
        .setStyle(ButtonStyle.Danger),

      new ButtonBuilder()
        .setCustomId("notificar")
        .setLabel("Notificar")
        .setStyle(ButtonStyle.Secondary)
    );

    await canal.send({
      content: `🎫 ${interaction.user}, seu ticket foi criado.`,
      components: [botoes]
    });

    return interaction.reply({ content: `✅ Ticket criado: ${canal}`, ephemeral: true });
  }

  // 🔹 Assumir
  if (interaction.customId === "assumir") {
    return interaction.reply(`🔒 ${interaction.user} assumiu este ticket.`);
  }

  // 🔹 Notificar
  if (interaction.customId === "notificar") {
    await interaction.channel.send(`🔔 ${interaction.user} solicitou atenção no ticket.`);
    return interaction.reply({ content: "Membro notificado!", ephemeral: true });
  }

  // 🔹 Fechar
  if (interaction.customId === "fechar") {

    const attachment = await transcript.createTranscript(interaction.channel);

    await interaction.channel.send({
      content: "📄 Transcript do ticket:",
      files: [attachment]
    });

    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 5000);
  }
});

// 🔹 Comando adicionar membro
client.on("messageCreate", async (message) => {

  if (message.content.startsWith("!add")) {
    const membro = message.mentions.members.first();
    if (!membro) return message.reply("Mencione alguém.");

    await message.channel.permissionOverwrites.edit(membro, {
      ViewChannel: true,
      SendMessages: true
    });

    message.reply(`${membro} foi adicionado ao ticket.`);
  }

  if (message.content.startsWith("!remove")) {
    const membro = message.mentions.members.first();
    if (!membro) return message.reply("Mencione alguém.");

    await message.channel.permissionOverwrites.delete(membro);

    message.reply(`${membro} foi removido do ticket.`);
  }

});

client.login(TOKEN);
