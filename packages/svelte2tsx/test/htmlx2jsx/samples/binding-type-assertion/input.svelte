<script lang="ts">
    let x: number = 1;
</script>

<input bind:value={x as unknown as string} />
<input bind:value={(x as unknown as string)} />
<input bind:value={x satisfies number as unknown} />
